import { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Button, TextInput } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useInventory, FoodItem } from '../context/InventoryContext';
import { getExpiryBucket } from '../utils/expiry';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Inventory'>;
type InventoryRouteProp = RouteProp<RootStackParamList, 'Inventory'>;

export default function InventoryScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<InventoryRouteProp>();
  const { items, loading } = useInventory();
  const [search, setSearch] = useState('');

  const filterExpiredOnly = route.params?.filter === 'expired';

  const filteredItems = useMemo(() => {
    let result = items;

    if (filterExpiredOnly) {
      result = result.filter((item) => getExpiryBucket(item.expiryDate) === 'expired');
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.location.toLowerCase().includes(query)
      );
    }

    return result;
  }, [items, search, filterExpiredOnly]);

  function renderItem({ item }: { item: FoodItem }) {
    const isExpired = getExpiryBucket(item.expiryDate) === 'expired';

    return (
      <TouchableOpacity
        style={[styles.card, isExpired && styles.cardExpired]}
        onPress={() => navigation.navigate('ItemDetails', { itemId: item.id })}
      >
        <Text style={[styles.itemName, isExpired && styles.textExpired]}>
          {item.name}
          {isExpired ? '  ⚠ Expired' : ''}
        </Text>
        <Text style={[styles.itemDetail, isExpired && styles.textExpired]}>
          {item.quantity} · {item.location || 'No location'}
        </Text>
        <Text style={[styles.itemDetail, isExpired && styles.textExpired]}>
          Expires: {item.expiryDate}
        </Text>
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
      {filterExpiredOnly && (
        <View style={styles.filterBanner}>
          <Text style={styles.filterBannerText}>Showing expired items only</Text>
          <TouchableOpacity onPress={() => navigation.setParams({ filter: undefined })}>
            <Text style={styles.filterBannerClear}>Clear filter</Text>
          </TouchableOpacity>
        </View>
      )}

      <Button title="Add New Item" onPress={() => navigation.navigate('AddItem')} />

      <TextInput
        style={styles.searchInput}
        placeholder="Search by name, category, or location..."
        value={search}
        onChangeText={setSearch}
      />

      {filteredItems.length === 0 ? (
        <Text style={styles.empty}>
          {items.length === 0
            ? 'No items yet. Add your first food item above.'
            : filterExpiredOnly
            ? 'No expired items.'
            : 'No items match your search.'}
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
  cardExpired: {
    backgroundColor: '#fdecea',
    borderWidth: 1,
    borderColor: '#e6a19a',
  },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemDetail: { color: '#555', marginTop: 2 },
  textExpired: { color: '#c0392b' },
  empty: { marginTop: 20, textAlign: 'center', color: '#888' },
  filterBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fdecea',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  filterBannerText: { color: '#c0392b', fontWeight: '600' },
  filterBannerClear: { color: '#c0392b', textDecorationLine: 'underline' },
});