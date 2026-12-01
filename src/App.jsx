import Navegacion from "./navegacion/Navegacion";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AdministracionAcademicaProvider } from "./componenetes/administracionAcademica/AdministracionAcademicaContext";
import { AutenticacionProvider } from "./componenetes/inicio-de-sesion/AutenticacionContext";

export default function App() {
  return (
    <SafeAreaProvider>
      <AutenticacionProvider>
        <AdministracionAcademicaProvider>
          <NavigationContainer>
            <Navegacion />
          </NavigationContainer>
        </AdministracionAcademicaProvider>
      </AutenticacionProvider>
    </SafeAreaProvider>
  );
};

