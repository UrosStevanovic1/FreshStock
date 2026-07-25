import { View, Text, Button, StyleSheet, Alert, Image } from 'react-native';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useInventory } from '../context/InventoryContext';

type ItemDetailsRouteProp = RouteProp<RootStackParamList, 'ItemDetails'>;
type NavProp = NativeStackNavigationProp<RootStackParamList, 'ItemDetails'>;

export default function ItemDetailsScreen() {
  const route = useRoute<ItemDetailsRouteProp>();
  const navigation = useNavigation<NavProp>();
  const { items, deleteItem } = useInventory();
  const { itemId } = route.params;

  const item = items.find((i) => i.id === itemId);

  if (!item) {
    return (
      <View style={styles.container}>
        <Text>Item not found. It may have been deleted.</Text>
      </View>
    );
  }

  function handleDelete() {
    Alert.alert('Delete item?', `Remove "${item!.name}" from inventory?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteItem(item!.id);
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('Error deleting item', error.message);
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{item.name}</Text>
      {item.photoUri ? <Image source={{ uri: item.photoUri }} style={styles.photo} /> : null}
      <Text style={styles.row}>Category: {item.category || '—'}</Text>
      <Text style={styles.row}>Quantity: {item.quantity}</Text>
      <Text style={styles.row}>Location: {item.location || '—'}</Text>
      <Text style={styles.row}>Expiry Date: {item.expiryDate}</Text>

      <View style={styles.buttonSpacing}>
        <Button title="Delete Item" color="#c0392b" onPress={handleDelete} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 8 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  photo: { width: '100%', height: 220, borderRadius: 10, marginBottom: 10 },
  row: { fontSize: 16, color: '#333' },
  buttonSpacing: { marginTop: 24 },
});