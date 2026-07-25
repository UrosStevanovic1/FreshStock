import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useInventory } from '../context/InventoryContext';

const LOCATIONS = ['Fridge', 'Freezer', 'Shelf', 'Storage Room'];

export default function StorageLocationsScreen() {
  const { items, loading } = useInventory();

  function countForLocation(location: string) {
    return items.filter(
      (item) => item.location.trim().toLowerCase() === location.toLowerCase()
    ).length;
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={LOCATIONS}
        keyExtractor={(location) => location}
        contentContainerStyle={styles.list}
        renderItem={({ item: location }) => (
          <View style={styles.card}>
            <Text style={styles.locationName}>{location}</Text>
            <Text style={styles.count}>{countForLocation(location)} item(s)</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  list: { gap: 10 },
  card: {
    backgroundColor: '#f2f2f2',
    padding: 16,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationName: { fontSize: 16, fontWeight: 'bold' },
  count: { color: '#555' },
  empty: { marginTop: 20, textAlign: 'center', color: '#888' },
});