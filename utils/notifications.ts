import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  if (!Device.isDevice) return false;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  return finalStatus === 'granted';
}

export async function scheduleExpiryNotification(itemName: string, expiryDate: string): Promise<string | null> {
  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const expiry = new Date(expiryDate);
  const notifyDate = new Date(expiry);
  notifyDate.setDate(notifyDate.getDate() - 2); // 2 days before expiry
  notifyDate.setHours(9, 0, 0, 0); // 9am reminder

  // Don't schedule notifications for dates in the past
  if (notifyDate.getTime() <= Date.now()) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Food expiring soon',
      body: `${itemName} expires on ${expiryDate}.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: notifyDate,
    },
  });

  return id;
}