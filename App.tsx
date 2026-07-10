import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import * as Linking from "expo-linking";
import AppNavigator from "./src/navigation/AppNavigator";

const linking = {
  prefixes: [Linking.createURL("/"), "credme://"],
  config: { screens: {} },
};

export default function App() {
  return (
    <NavigationContainer linking={linking}>
      <StatusBar style="light" />
      <AppNavigator />
    </NavigationContainer>
  );
}
