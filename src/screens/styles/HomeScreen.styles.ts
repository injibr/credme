import styled from "styled-components/native";

// Layout
export const Container = styled.SafeAreaView`
  flex: 1;
  background-color: #f0f4ff;
`;

export const Content = styled.ScrollView.attrs({
  contentContainerStyle: { padding: 0, paddingBottom: 48 },
})``;

// Header
export const HeaderBand = styled.View`
  background-color: #0d47a1;
  padding: 28px 24px;
  align-items: center;
  margin-bottom: 24px;
`;

export const HeaderRow = styled.View`
  flex-direction: row;
  align-items: baseline;
`;

export const LogoMark = styled.Text`
  font-size: 34px;
  font-weight: 900;
  color: #fff;
  letter-spacing: -1px;
`;

export const LogoAccent = styled.Text`
  font-size: 34px;
  font-weight: 900;
  color: #82b1ff;
  letter-spacing: -1px;
`;

export const Tagline = styled.Text`
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  margin-top: 4px;
  letter-spacing: 0.5px;
`;

// Hero Card
export const HeroCard = styled.View`
  margin: 0 24px 24px;
  background-color: #fff;
  border-radius: 20px;
  padding: 20px;
  align-items: center;
  shadow-color: #0d47a1;
  shadow-offset: 0px 4px;
  shadow-opacity: 0.12;
  shadow-radius: 12px;
  elevation: 4;
`;

export const HeroIcon = styled.Text`
  font-size: 44px;
  margin-bottom: 10px;
`;

export const HeroTitle = styled.Text`
  font-size: 20px;
  font-weight: 800;
  color: #0d47a1;
`;

export const HeroDesc = styled.Text`
  font-size: 13px;
  color: #546e7a;
  text-align: center;
  margin-top: 8px;
  line-height: 20px;
`;

// Section Label
export const SectionLabel = styled.Text`
  font-size: 12px;
  font-weight: 700;
  color: #90a4ae;
  letter-spacing: 1px;
  margin-bottom: 10px;
  margin-left: 24px;
  margin-right: 24px;
  text-transform: uppercase;
`;

// Info Cards
export const InfoCards = styled.View`
  flex-direction: row;
  gap: 10px;
  margin-bottom: 28px;
  margin-left: 24px;
  margin-right: 24px;
`;

export const InfoCard = styled.View`
  flex: 1;
  background-color: #fff;
  border-radius: 16px;
  padding: 14px;
  align-items: center;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.07;
  shadow-radius: 6px;
  elevation: 2;
`;

export const InfoIcon = styled.Text`
  font-size: 28px;
  margin-bottom: 6px;
`;

export const InfoTitle = styled.Text`
  font-size: 14px;
  font-weight: 700;
  color: #1565c0;
`;

export const InfoDesc = styled.Text`
  font-size: 10px;
  color: #78909c;
  text-align: center;
  margin-top: 3px;
`;

// Status Cards
export const StatusCard = styled.View<{ variant?: "error" | "success" }>`
  background-color: #fff;
  border-radius: 16px;
  padding: 24px;
  align-items: center;
  margin-bottom: 24px;
  margin-left: 24px;
  margin-right: 24px;
  shadow-color: #000;
  shadow-offset: 0px 2px;
  shadow-opacity: 0.07;
  shadow-radius: 8px;
  elevation: 3;
  border-top-width: ${({ variant }) => (variant ? "4px" : "0px")};
  border-top-color: ${({ variant }) =>
    variant === "error" ? "#E53935" : variant === "success" ? "#1565C0" : "transparent"};
`;

export const StatusText = styled.Text`
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-top: 12px;
`;

export const StatusHint = styled.Text`
  font-size: 12px;
  color: #90a4ae;
  margin-top: 4px;
`;

export const ErrorIcon = styled.Text`
  font-size: 32px;
`;

export const ErrorText = styled.Text`
  font-size: 14px;
  color: #c62828;
  margin-top: 8px;
  text-align: center;
`;

export const SuccessIcon = styled.Text`
  font-size: 32px;
`;

export const SuccessTitle = styled.Text`
  font-size: 16px;
  font-weight: 700;
  color: #1565c0;
  margin-top: 8px;
`;

export const SuccessCount = styled.Text`
  font-size: 13px;
  color: #607d8b;
  margin-top: 4px;
`;

export const RetryButton = styled.TouchableOpacity`
  margin-top: 16px;
  padding: 8px 20px;
  background-color: #e3f2fd;
  border-radius: 8px;
`;

export const RetryText = styled.Text`
  font-size: 14px;
  font-weight: 600;
  color: #1565c0;
`;

// Main Button
export const ButtonsContainer = styled.View`
  gap: 16px;
  padding: 0 24px;
`;

export const MainButton = styled.TouchableOpacity`
  background-color: #1565c0;
  border-radius: 16px;
  padding: 20px 24px;
  align-items: center;
  shadow-color: #0d47a1;
  shadow-offset: 0px 6px;
  shadow-opacity: 0.35;
  shadow-radius: 12px;
  elevation: 8;
`;

export const MainButtonText = styled.Text`
  font-size: 16px;
  font-weight: 700;
  color: #fff;
`;

export const MainButtonHint = styled.Text`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.65);
  margin-top: 4px;
`;

export const OrText = styled.Text`
  font-size: 13px;
  color: #90a4ae;
  text-align: center;
`;

// Single Buttons
export const SingleButtons = styled.View`
  flex-direction: row;
  gap: 10px;
`;

export const SingleButton = styled.TouchableOpacity`
  flex: 1;
  background-color: #fff;
  border-radius: 12px;
  padding: 14px 0;
  align-items: center;
  border-width: 1.5px;
  border-color: #90caf9;
`;

export const SingleButtonIcon = styled.Text`
  font-size: 22px;
  margin-bottom: 4px;
`;

export const SingleButtonText = styled.Text`
  font-size: 11px;
  font-weight: 700;
  color: #1565c0;
`;
