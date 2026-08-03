import { useState } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function ItemCounter() {
  const [count, setCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text style={styles.countText}>Count: {count}</Text>
      <Button title="Increment" onPress={() => setCount(count + 1)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 8 },
  countText: { fontSize: 16, fontWeight: 'bold' },
});