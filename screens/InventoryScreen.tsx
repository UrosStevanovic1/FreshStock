import { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Button, TextInput } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useInventory, FoodItem } from '../context/InventoryContext';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Inventory'>;

export default function InventoryScreen() {
  const navigation = useNavigation<NavProp>();
  const { items, loading } = useInventory();
  const [search, setSearch] = useState('');

  const filteredItems = useMemo(() => {
    if (!search.trim()) return items;
    const query = search.trim().toLowerCase();
    return items.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query)
    );
  }, [items, search]);

  function renderItem({ item }: { item: FoodItem }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ItemDetails', { itemId: item.id })}
      >
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDetail}>
          {item.quantity} · {item.location || 'No location'}
        </Text>
        <Text style={styles.itemDetail}>Expires: {item.expiryDate}</Text>
      </TouchableOpacity>
    );
  }

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>Loading inventory...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Button title="Add New Item" onPress={() => navigation.navigate('AddItem')} />

      <TextInput
        style={styles.searchInput}
        placeholder="Search by name, category, or location..."
        value={search}
        onChangeText={setSearch}
      />

      {filteredItems.length === 0 ? (
        <Text style={styles.empty}>
          {items.length === 0 ? 'No items yet. Add your first food item above.' : 'No items match your search.'}
        </Text>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginTop: 12,
  },
  list: { gap: 10, marginTop: 12 },
  card: {
    backgroundColor: '#f2f2f2',
    padding: 14,
    borderRadius: 10,
  },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemDetail: { color: '#555', marginTop: 2 },
  empty: { marginTop: 20, textAlign: 'center', color: '#888' },
});