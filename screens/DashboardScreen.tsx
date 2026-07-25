import { useMemo } from 'react';
import { View, Text, Button, StyleSheet, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Dashboard'>;

function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(dateStr);
  const diffMs = expiry.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export default function DashboardScreen() {
  const navigation = useNavigation<NavProp>();
  const { logout, user } = useAuth();
  const { items, loading } = useInventory();

  const { expired, expiringSoon, fresh } = useMemo(() => {
    const expired: typeof items = [];
    const expiringSoon: typeof items = [];
    const fresh: typeof items = [];

    for (const item of items) {
      const days = daysUntil(item.expiryDate);
      if (days < 0) expired.push(item);
      else if (days <= 3) expiringSoon.push(item);
      else fresh.push(item);
    }

    return { expired, expiringSoon, fresh };
  }, [items]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.email}>Logged in as: {user?.email}</Text>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, styles.expiredCard]}>
          <Text style={styles.statNumber}>{expired.length}</Text>
          <Text style={styles.statLabel}>Expired</Text>
        </View>
        <View style={[styles.statCard, styles.soonCard]}>
          <Text style={styles.statNumber}>{expiringSoon.length}</Text>
          <Text style={styles.statLabel}>Expiring Soon</Text>
        </View>
        <View style={[styles.statCard, styles.freshCard]}>
          <Text style={styles.statNumber}>{fresh.length}</Text>
          <Text style={styles.statLabel}>Fresh</Text>
        </View>
      </View>

      <View style={styles.buttonGroup}>
        <Button title="Go to Inventory" onPress={() => navigation.navigate('Inventory')} />
        <View style={styles.gap} />
        <Button title="Go to Storage Locations" onPress={() => navigation.navigate('StorageLocations')} />
        <View style={styles.gap} />
        <Button title="Log Out" color="#c0392b" onPress={logout} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold' },
  email: { color: '#666', marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 24, flexWrap: 'wrap' },
  statCard: {
    flex: 1,
    minWidth: 90,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  expiredCard: { backgroundColor: '#fdecea' },
  soonCard: { backgroundColor: '#fff4e0' },
  freshCard: { backgroundColor: '#e7f7ec' },
  statNumber: { fontSize: 24, fontWeight: 'bold' },
  statLabel: { color: '#555', marginTop: 4, textAlign: 'center' },
  buttonGroup: { marginTop: 8 },
  gap: { height: 10 },
});