# FreshStock

A mobile app that helps kitchens, restaurants, cafés, and food banks keep track of their food. It shows what food you have, where it is stored, and when it will go bad.

Made for BIT4.6A — Advanced Mobile Development, Final Practical Project.

**Made by:** Uros Stevanovic

---

## What this app is built with

- **React Native + Expo** — the framework used to build the app
- **TypeScript** — a safer version of JavaScript that catches mistakes early
- **React Navigation** — moves you between the different screens
- **React Context + Hooks** — keeps track of information (like who is logged in, and what food items exist) so every screen can use it
- **Firebase Authentication** — handles login and sign up
- **Cloud Firestore** — an online database that stores all the food items
- **AsyncStorage** — saves a copy of the data on the phone, so the app still shows something even without internet
- **Expo Image Picker** — lets you take a photo with the camera
- **Expo Notifications** — sends a reminder before food expires

---

## How to run this project

### What you need first

- Node.js installed on your computer
- A phone with the **Expo Go** app installed
- A Firebase account with a project set up (Authentication + Firestore turned on)

### Steps

1. **Download the project and install everything it needs:**
   ```bash
   git clone https://github.com/UrosStevanovic1/FreshStock.git
   cd FreshStock
   npm install
   ```

2. **Add your own Firebase settings.**
   This project needs a file called `firebaseConfig.ts` in the main folder. This file is not included here on purpose (it holds private keys), so you need to create it yourself:

   ```ts
   // firebaseConfig.ts
   import { initializeApp } from 'firebase/app';
   import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
   import AsyncStorage from '@react-native-async-storage/async-storage';

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_SENDER_ID",
     appId: "YOUR_APP_ID",
   };

   const app = initializeApp(firebaseConfig);
   export const auth = initializeAuth(app, {
     persistence: getReactNativePersistence(AsyncStorage),
   });
   export default app;
   ```

   You can find these values in your Firebase project settings, under "Your apps."

3. **Turn on Firestore security rules.**
   In the Firebase website, go to Firestore Database → Rules, and paste this:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /items/{itemId} {
         allow read, delete, update: if request.auth != null && request.auth.uid == resource.data.ownerId;
         allow create: if request.auth != null && request.auth.uid == request.resource.data.ownerId;
       }
     }
   }
   ```
   This makes sure each person can only see their own food items, not anyone else's.

4. **Start the app:**
   ```bash
   npx expo start -c
   ```
   Scan the QR code with your phone's Camera app. Make sure your phone and computer are on the same WiFi.

---

## The screens in the app

1. **Login** — sign up or log in with an email and password
2. **Dashboard** — shows how many items are expired, expiring soon, or still fresh. Tap "Expired" to see just those items.
3. **Inventory** — the full list of food items. You can search or filter it.
4. **Add Item** — add a new food item, take a photo of it, and pick where it's stored
5. **Item Details** — see everything about one item, and delete it if you want
6. **Storage Locations** — see how many items are in the fridge, freezer, shelf, or storage room

---

## What this project covers (course requirements)

| What was needed | Where you can find it |
|---|---|
| Moving between screens | `App.tsx` — 6 screens, all connected |
| Keeping track of data (state) | `context/AuthContext.tsx` and `context/InventoryContext.tsx` |
| Using TypeScript properly | Everywhere — screens, data types, navigation |
| Using an outside service (backend) | Firebase Authentication and Firestore |
| Saving data on the phone | AsyncStorage, used as a backup copy |
| Using the phone's hardware | The camera, in `screens/AddItemScreen.tsx` |
| A clean design that fits different phones | Dashboard's cards resize to fit the screen |
| Handling errors and loading | Loading messages and error pop-ups everywhere something can go wrong |

**Extra things added, not required but included anyway:**
- Search and filter on the Inventory screen
- A reminder notification 2 days before food expires
- Red highlighting for expired items, with a quick way to jump straight to them from the Dashboard
- A written test (`utils/__tests__/expiry.test.ts`) that checks the expiry-date logic works correctly

---

## Things that could be improved later

- Right now you can add or delete an item, but not edit one
- The 4 storage locations are fixed and can't be changed by the user
- There's no way yet to warn about low stock (running out of something)
- Notifications were tested for permission and scheduling, but not confirmed over several real days
