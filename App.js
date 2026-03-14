import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './src/screens/HomeScreen';
import RoomsScreen from './src/screens/RoomsScreen';
import RoomDetailScreen from './src/screens/RoomDetailScreen';
import BookingScreen from './src/screens/BookingScreen';
import AvailabilityScreen from './src/screens/AvailabilityScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const GOLD = '#C8973A';
const DARK = '#0F172A';

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: DARK,
          borderTopColor: '#1E293B',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: '🏨  Home' }}
      />
      <Tab.Screen
        name="Rooms"
        component={RoomsScreen}
        options={{
          tabBarLabel: '🛏️  Rooms',
          headerShown: true,
          title: 'Our Rooms & Suites',
          headerStyle: { backgroundColor: DARK },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '800' },
        }}
      />
      <Tab.Screen
        name="Booking"
        component={BookingScreen}
        options={{
          tabBarLabel: '📅  Book',
          headerShown: true,
          title: 'Book a Room',
          headerStyle: { backgroundColor: DARK },
          headerTintColor: GOLD,
          headerTitleStyle: { fontWeight: '800', color: GOLD },
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor={DARK} />
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: DARK },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: { fontWeight: '800' },
              contentStyle: { backgroundColor: '#F8FAFC' },
            }}
          >
            <Stack.Screen
              name="Main"
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="RoomDetail"
              component={RoomDetailScreen}
              options={({ route }) => ({
                title: route.params?.name || 'Room Detail',
                headerTintColor: GOLD,
              })}
            />
            <Stack.Screen
              name="Availability"
              component={AvailabilityScreen}
              options={{
                title: 'Available Rooms',
                headerTintColor: GOLD,
              }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: GOLD,
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: DARK,
          borderTopColor: '#1E293B',
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarIcon: ({ color, size }) => {
          const icons = { Home: '🏨', Rooms: '🛏️' };
          return null; // icons rendered via tabBarLabel override below
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: '🏨  Home' }}
      />
      <Tab.Screen
        name="Rooms"
        component={RoomsScreen}
        options={{
          tabBarLabel: '🛏️  Rooms',
          headerShown: true,
          title: 'Our Rooms & Suites',
          headerStyle: { backgroundColor: DARK },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '800' },
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor={DARK} />
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: DARK },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: { fontWeight: '800' },
              contentStyle: { backgroundColor: '#F8FAFC' },
            }}
          >
            <Stack.Screen
              name="Main"
              component={HomeTabs}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="RoomDetail"
              component={RoomDetailScreen}
              options={({ route }) => ({
                title: route.params?.name || 'Room Detail',
                headerTintColor: GOLD,
              })}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
