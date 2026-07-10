import React, { useState, useEffect, useRef } from "react";
import { ActivityIndicator, Linking, AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { openWalletForVerification, pollVPStatus, getVPResult } from "../services/verifyService";
import {
  Container,
  Content,
  HeaderBand,
  HeaderRow,
  LogoMark,
  LogoAccent,
  Tagline,
  HeroCard,
  HeroIcon,
  HeroTitle,
  HeroDesc,
  SectionLabel,
  InfoCards,
  InfoCard,
  InfoIcon,
  InfoTitle,
  InfoDesc,
  StatusCard,
  StatusText,
  StatusHint,
  ErrorIcon,
  ErrorText,
  SuccessIcon,
  SuccessTitle,
  SuccessCount,
  RetryButton,
  RetryText,
  ButtonsContainer,
  MainButton,
  MainButtonText,
  MainButtonHint,
  OrText,
  SingleButtons,
  SingleButton,
  SingleButtonIcon,
  SingleButtonText,
} from "./styles/HomeScreen.styles";

const PENDING_POLL_KEY = "credme_pending_poll";

type Status = "idle" | "loading" | "waiting" | "success" | "error";

export default function HomeScreen() {
  const [status, setStatus] = useState<Status>("idle");
  const [loadingMsg, setLoadingMsg] = useState("Conectando...");
  const [errorMsg, setErrorMsg] = useState("");
  const [credentials, setCredentials] = useState<any[]>([]);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startPolling = (transactionId: string, requestId: string) => {
    if (pollRef.current) clearInterval(pollRef.current);
    setStatus("waiting");
    let consecutiveErrors = 0;

    const checkStatus = async () => {
      try {
        const vpStatus = await pollVPStatus(requestId);
        consecutiveErrors = 0;
        if (vpStatus === "VP_SUBMITTED") {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          await AsyncStorage.removeItem(PENDING_POLL_KEY);
          try {
            const result = await getVPResult(transactionId);
            setCredentials(result.credentials);
            setStatus("success");
          } catch (resultErr: any) {
            setErrorMsg(resultErr?.message || "Verificação falhou. A credencial pode ser inválida.");
            setStatus("error");
          }
        } else if (vpStatus === "EXPIRED") {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          await AsyncStorage.removeItem(PENDING_POLL_KEY);
          setErrorMsg("Solicitação expirada. Tente novamente.");
          setStatus("error");
        }
      } catch (e: any) {
        consecutiveErrors++;
        console.warn("[CredMe] Poll error:", e?.message);
        if (consecutiveErrors >= 5) {
          if (pollRef.current) clearInterval(pollRef.current);
          pollRef.current = null;
          await AsyncStorage.removeItem(PENDING_POLL_KEY);
          setErrorMsg("Não foi possível verificar o status. Tente novamente.");
          setStatus("error");
        }
      }
    };

    checkStatus();
    pollRef.current = setInterval(checkStatus, 3000);
  };

  useEffect(() => {
    const restorePoll = () => {
      AsyncStorage.getItem(PENDING_POLL_KEY).then((saved) => {
        if (!saved) return;
        try {
          const { transactionId, requestId } = JSON.parse(saved);
          if (transactionId && requestId && !pollRef.current) startPolling(transactionId, requestId);
        } catch {
          AsyncStorage.removeItem(PENDING_POLL_KEY);
        }
      });
    };

    restorePoll();

    const appStateSub = AppState.addEventListener("change", (state) => {
      if (state === "active") restorePoll();
    });

    const sub = Linking.addEventListener("url", () => restorePoll());
    return () => {
      sub.remove();
      appStateSub.remove();
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  const handleRequest = async (singleCredentialId?: string) => {
    setStatus("loading");
    setLoadingMsg("Conectando...");
    setErrorMsg("");
    setCredentials([]);

    try {
      const { transactionId, requestId } = await openWalletForVerification(
        (attempt, max) => setLoadingMsg(`Reconectando... (${attempt}/${max})`),
        singleCredentialId
      );
      await AsyncStorage.setItem(PENDING_POLL_KEY, JSON.stringify({ transactionId, requestId }));
      startPolling(transactionId, requestId);
    } catch (e: any) {
      setErrorMsg(e?.message || "Erro ao solicitar credenciais.");
      setStatus("error");
    }
  };

  const reset = () => {
    if (pollRef.current) clearInterval(pollRef.current);
    AsyncStorage.removeItem(PENDING_POLL_KEY);
    setStatus("idle");
    setCredentials([]);
    setErrorMsg("");
  };

  return (
    <Container>
      <Content>
        {/* Header */}
        <HeaderBand>
          <HeaderRow>
            <LogoMark>Cred</LogoMark>
            <LogoAccent>Me</LogoAccent>
          </HeaderRow>
          <Tagline>Análise de crédito inteligente</Tagline>
        </HeaderBand>

        <HeroCard>
          <HeroIcon>💳</HeroIcon>
          <HeroTitle>Solicitação de Crédito</HeroTitle>
          <HeroDesc>
            Para prosseguir com a análise, precisamos verificar suas credenciais rurais via carteira digital.
          </HeroDesc>
        </HeroCard>

        {/* Info Cards */}
        <SectionLabel>Documentos necessários</SectionLabel>
        <InfoCards>
          <InfoCard>
            <InfoIcon>📋</InfoIcon>
            <InfoTitle>CCIR</InfoTitle>
            <InfoDesc>Certificado de Cadastro de Imóvel Rural</InfoDesc>
          </InfoCard>
          <InfoCard>
            <InfoIcon>🧾</InfoIcon>
            <InfoTitle>Recibo CAR</InfoTitle>
            <InfoDesc>Recibo de Inscrição no CAR</InfoDesc>
          </InfoCard>
          <InfoCard>
            <InfoIcon>🌿</InfoIcon>
            <InfoTitle>CAR Doc</InfoTitle>
            <InfoDesc>Documento Ambiental Rural</InfoDesc>
          </InfoCard>
        </InfoCards>

        {/* Status */}
        {status === "loading" && (
          <StatusCard>
            <ActivityIndicator size="large" color="#1565C0" />
            <StatusText>{loadingMsg}</StatusText>
          </StatusCard>
        )}

        {status === "waiting" && (
          <StatusCard>
            <ActivityIndicator size="large" color="#F57C00" />
            <StatusText>Aguardando autorização...</StatusText>
            <StatusHint>Confirme na sua carteira digital</StatusHint>
          </StatusCard>
        )}

        {status === "error" && (
          <StatusCard variant="error">
            <ErrorIcon>⚠️</ErrorIcon>
            <ErrorText>{errorMsg}</ErrorText>
            <RetryButton onPress={reset}>
              <RetryText>Tentar novamente</RetryText>
            </RetryButton>
          </StatusCard>
        )}

        {status === "success" && (
          <StatusCard variant="success">
            <SuccessIcon>✅</SuccessIcon>
            <SuccessTitle>Crédito pré-aprovado!</SuccessTitle>
            <SuccessCount>{credentials.length} credencial(is) verificada(s)</SuccessCount>
            <RetryButton onPress={reset}>
              <RetryText>Nova solicitação</RetryText>
            </RetryButton>
          </StatusCard>
        )}

        {/* Buttons */}
        {status === "idle" && (
          <ButtonsContainer>
            <MainButton onPress={() => handleRequest()} activeOpacity={0.8}>
              <MainButtonText>Verificar documentos e solicitar crédito</MainButtonText>
              <MainButtonHint>Abre sua carteira digital para compartilhar</MainButtonHint>
            </MainButton>

            <OrText>ou verifique individualmente:</OrText>

            <SingleButtons>
              <SingleButton onPress={() => handleRequest("CCIRCredential")} activeOpacity={0.8}>
                <SingleButtonIcon>📋</SingleButtonIcon>
                <SingleButtonText>CCIR</SingleButtonText>
              </SingleButton>
              <SingleButton onPress={() => handleRequest("CARReceipt")} activeOpacity={0.8}>
                <SingleButtonIcon>🧾</SingleButtonIcon>
                <SingleButtonText>Recibo CAR</SingleButtonText>
              </SingleButton>
              <SingleButton onPress={() => handleRequest("CARDocument")} activeOpacity={0.8}>
                <SingleButtonIcon>🌿</SingleButtonIcon>
                <SingleButtonText>CAR Doc</SingleButtonText>
              </SingleButton>
            </SingleButtons>
          </ButtonsContainer>
        )}
      </Content>
    </Container>
  );
}
