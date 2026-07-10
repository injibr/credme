import { Linking } from "react-native";

const BASE_URL = process.env.EXPO_PUBLIC_VERIFY_BASE_URL!;
const CLIENT_ID = process.env.EXPO_PUBLIC_CLIENT_ID!;
const ORIGIN = `${process.env.EXPO_PUBLIC_APP_SCHEME}://`;

const PRESENTATION_DEFINITION = {
  id: "imovel-rural-check",
  input_descriptors: [
    {
      id: "CCIRCredential",
      name: "CCIR - Certificado de Cadastro",
      purpose: "Verificar cadastro do imóvel rural (CCIR)",
      constraints: {
        fields: [{ path: ["$.type"], filter: { type: "string", pattern: "CCIRCredential" } }],
      },
    },
    {
      id: "CARReceipt",
      name: "CAR - Recibo de Inscrição",
      purpose: "Verificar inscrição do imóvel no CAR",
      constraints: {
        fields: [{ path: ["$.type"], filter: { type: "string", pattern: "CARReceipt" } }],
      },
    },
    {
      id: "CARDocument",
      name: "CAR - Documento",
      purpose: "Verificar documento do imóvel no CAR",
      constraints: {
        fields: [{ path: ["$.type"], filter: { type: "string", pattern: "CARDocument" } }],
      },
    },
  ],
};

const CLIENT_METADATA = {
  client_name: "CredMe",
  vp_formats: {
    ldp_vp: {
      proof_type: ["Ed25519Signature2018", "Ed25519Signature2020", "RsaSignature2018"],
    },
  },
};

type QrData = {
  transactionId: string;
  requestId: string;
  expiresAt?: number;
  requestUri?: string;
  authorizationDetails?: {
    responseType: string;
    responseMode: string;
    nonce: string;
    responseUri: string;
    presentationDefinition?: object;
  };
};

function buildDeepLinkUrl(data: QrData): string {
  if (!data.authorizationDetails) {
    throw new Error("Missing authorization details");
  }

  const params = new URLSearchParams();
  params.set("client_id", CLIENT_ID);
  params.set("state", data.requestId);
  params.set("response_type", "vp_token");
  params.set("response_mode", "direct_post");
  params.set("nonce", data.authorizationDetails.nonce);
  params.set("response_uri", `${BASE_URL}/v1/verify/vp-submission/direct-post`);
  params.set(
    "presentation_definition",
    JSON.stringify(data.authorizationDetails.presentationDefinition || PRESENTATION_DEFINITION)
  );
  params.set("client_metadata", JSON.stringify(CLIENT_METADATA));
  params.set("origin", ORIGIN);
  params.set("requestId", data.requestId);

  return `openid4vp://authorize?${params.toString()}`;
}

async function resolveAuthorizationDetails(data: QrData): Promise<QrData> {
  if (data.authorizationDetails) return data;

  let nonce = "";

  if (data.requestUri) {
    try {
      const res = await fetch(data.requestUri);
      const jwt = await res.text();
      const parts = jwt.split(".");
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
        return {
          ...data,
          authorizationDetails: {
            responseType: payload.response_type || "vp_token",
            responseMode: payload.response_mode || "direct_post",
            nonce: payload.nonce || "",
            responseUri: `${BASE_URL}/v1/verify/vp-submission/direct-post`,
            presentationDefinition: payload.presentation_definition || PRESENTATION_DEFINITION,
          },
        };
      }
    } catch (e: any) {
      console.warn("[CredMe] Could not fetch requestUri:", e?.message);
      nonce = btoa(Date.now().toString());
    }
  }

  if (!nonce) nonce = btoa(Date.now().toString());
  return {
    ...data,
    authorizationDetails: {
      responseType: "vp_token",
      responseMode: "direct_post",
      nonce,
      responseUri: `${BASE_URL}/v1/verify/vp-submission/direct-post`,
      presentationDefinition: PRESENTATION_DEFINITION,
    },
  };
}

export async function createVPRequest(
  onRetry?: (attempt: number, max: number) => void,
  singleCredentialId?: string
): Promise<{ transactionId: string; requestId: string; deepLinkUrl: string }> {
  const presentationDef = singleCredentialId
    ? {
        id: PRESENTATION_DEFINITION.id,
        input_descriptors: PRESENTATION_DEFINITION.input_descriptors.filter(
          (d) => d.id === singleCredentialId
        ),
      }
    : PRESENTATION_DEFINITION;

  const url = `${BASE_URL}/v1/verify/vp-request`;
  const body = JSON.stringify({ clientId: CLIENT_ID, presentationDefinition: presentationDef });

  let response: Response | undefined;
  const MAX_RETRIES = 5;
  const RETRY_DELAYS = [2000, 4000, 6000, 8000];

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      if (attempt > 1) onRetry?.(attempt, MAX_RETRIES);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      break;
    } catch (e: any) {
      if (attempt === MAX_RETRIES) {
        throw new Error(`Falha na conexão após ${MAX_RETRIES} tentativas: ${e?.message}`);
      }
      const delay = RETRY_DELAYS[attempt - 1] ?? 8000;
      await new Promise((res) => setTimeout(res, delay));
    }
  }

  if (!response!) throw new Error("No response received");
  const text = await response!.text();

  if (!response!.ok) {
    throw new Error(`Falha ao criar solicitação (${response.status}): ${text.substring(0, 200)}`);
  }

  const data: QrData = JSON.parse(text);
  const resolved = await resolveAuthorizationDetails(data);
  const deepLinkUrl = buildDeepLinkUrl(resolved);

  return { transactionId: data.transactionId, requestId: data.requestId, deepLinkUrl };
}

export async function pollVPStatus(requestId: string): Promise<"ACTIVE" | "VP_SUBMITTED" | "EXPIRED"> {
  const url = `${BASE_URL}/v1/verify/vp-request/${requestId}/status`;
  const response = await fetch(url);
  const text = await response.text();

  if (!response.ok) throw new Error(`Falha ao consultar status (${response.status})`);
  const data = JSON.parse(text);
  return data.status;
}

export async function getVPResult(transactionId: string): Promise<{ verified: boolean; credentials: any[] }> {
  const response = await fetch(`${BASE_URL}/v1/verify/vp-result/${transactionId}`);
  const text = await response.text();
  if (!response.ok) throw new Error("Falha ao obter resultado da verificação");

  const data = JSON.parse(text);

  if (data.vpResultStatus !== "SUCCESS" || !data.vcResults?.length) {
    throw new Error(`Verificação indisponível: status=${data.vpResultStatus}`);
  }

  const credentials = data.vcResults.map((r: any) => {
    try {
      return typeof r.vc === "string" ? JSON.parse(r.vc) : r.vc;
    } catch {
      return r.vc;
    }
  });
  return { verified: true, credentials };
}

export async function openWalletForVerification(
  onRetry?: (attempt: number, max: number) => void,
  singleCredentialId?: string
): Promise<{ transactionId: string; requestId: string }> {
  const { transactionId, requestId, deepLinkUrl } = await createVPRequest(onRetry, singleCredentialId);

  try {
    await Linking.openURL(deepLinkUrl);
  } catch {
    throw new Error("Nenhum wallet compatível encontrado. Instale o Guarda Wallet.");
  }

  return { transactionId, requestId };
}
