import { StyleSheet, Text, View} from 'react-native'
import {Link} from '@react-navigation/native';

export default function Inicio() {
  return (
    <View style={styles.container}>
      <Text>SIX SEVEN</Text>
        <Link to={{screen: 'Inicio2'}}>Ir a Inicio2</Link>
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
