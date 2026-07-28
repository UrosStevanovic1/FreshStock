import { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ScrollView, Alert, Image, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList } from '../App';
import { useInventory } from '../context/InventoryContext';
import { scheduleExpiryNotification } from '../utils/notifications';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'AddItem'>;

const STORAGE_LOCATIONS = ['Fridge', 'Freezer', 'Shelf', 'Storage Room'];

export default function AddItemScreen() {
  const navigation = useNavigation<NavProp>();
  const { addItem } = useInventory();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [location, setLocation] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  async function handleTakePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera permission needed', 'Please allow camera access to take a photo.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      quality: 0.5,
      allowsEditing: true,
    });

    if (!result.canceled && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSave() {
    if (!name.trim() || !quantity.trim() || !expiryDate.trim()) {
      Alert.alert('Missing info', 'Name, quantity, and expiry date are required.');
      return;
    }

    try {
      await addItem({ name, category, quantity, location, expiryDate, photoUri: photoUri ?? '' });
      await scheduleExpiryNotification(name, expiryDate);
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error saving item', error.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.label}>Item Name *</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g. Milk" />

      <Text style={styles.label}>Category</Text>
      <TextInput style={styles.input} value={category} onChangeText={setCategory} placeholder="e.g. Dairy" />

      <Text style={styles.label}>Quantity *</Text>
      <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} placeholder="e.g. 2 liters" />

      <Text style={styles.label}>Storage Location</Text>
      <View style={styles.locationRow}>
        {STORAGE_LOCATIONS.map((loc) => {
          const isSelected = location === loc;
          return (
            <TouchableOpacity
              key={loc}
              style={[styles.locationChip, isSelected && styles.locationChipSelected]}
              onPress={() => setLocation(loc)}
            >
              <Text style={[styles.locationChipText, isSelected && styles.locationChipTextSelected]}>
                {loc}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Expiry Date *</Text>
      <TextInput style={styles.input} value={expiryDate} onChangeText={setExpiryDate} placeholder="YYYY-MM-DD" />

      <Text style={styles.label}>Photo</Text>
      {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}
      <Button title={photoUri ? 'Retake Photo' : 'Take Photo'} onPress={handleTakePhoto} />

      <View style={styles.saveSpacing}>
        <Button title="Save Item" onPress={handleSave} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 4 },
  label: { fontWeight: 'bold', marginTop: 12, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  locationRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  locationChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f2f2f2',
  },
  locationChipSelected: {
    backgroundColor: '#2C5F2D',
    borderColor: '#2C5F2D',
  },
  locationChipText: {
    color: '#333',
    fontSize: 14,
  },
  locationChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    marginBottom: 8,
  },
  saveSpacing: { marginTop: 20 },
});