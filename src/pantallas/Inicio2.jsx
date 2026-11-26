import { StyleSheet, Text, View} from 'react-native'
import {Link} from '@react-navigation/native';

export default function Inicio() {
  return (
    <View style={styles.container}>
      <Text>SKIBIDI</Text>
      <Link to={{screen: 'Inicio'}}>Ir a Inicio</Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
