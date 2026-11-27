import Navegacion from "./navegacion/Navegacion";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Navegacion />
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

