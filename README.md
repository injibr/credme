# CredMe

Aplicativo de análise de crédito rural com verificação de credenciais via carteira digital (OpenID4VP).

## Pré-requisitos

- Node.js 18+
- Android SDK (Android Studio) com NDK 27.1.12297006
- JDK 17+
- Dispositivo/emulador Android

## Setup

1. Clone o repositório:

```bash
git clone https://github.com/injibr/credme.git

cd credme
```

2. Instale as dependências:

```bash
npm install
```

3. Gere a pasta nativa (obrigatório antes do primeiro build):

```bash
npx expo prebuild --platform android
```

4. Rode o app:

```bash
npm run android
```