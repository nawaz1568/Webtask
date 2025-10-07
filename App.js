import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';
import { Platform, LogBox } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import WebViewScreen from './screens/WebViewScreen';
import VideoPlayerScreen from './screens/VideoScreen';

LogBox.ignoreLogs([
  'expo-notifications: Android Push notifications',
  'Remote notifications',
  'expo-notifications',
  'expo-av',
  'Expo AV has been deprecated',
]);

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const Tab = createBottomTabNavigator();

export default function App() {
  const notificationListener = useRef();
  const responseListener = useRef();

  useEffect(() => {
    
    registerForPushNotificationsAsync();

    notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
      console.log('✅ Notification received:', notification.request.content.title);
    });

    responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('👆 Notification tapped:', response.notification.request.content.title);
    });

    
    return () => {
      if (notificationListener.current) {
        notificationListener.current.remove();
      }
      if (responseListener.current) {
        responseListener.current.remove();
      }
    };
  }, []);

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'WebView') {
              iconName = focused ? 'globe' : 'globe-outline';
            } else if (route.name === 'VideoPlayer') {
              iconName = focused ? 'play-circle' : 'play-circle-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarStyle: {
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        })}
      >
        <Tab.Screen 
          name="WebView" 
          component={WebViewScreen}
          options={{
            tabBarLabel: 'Website',
            title: 'WebView + Notifications',
          }}
        />
        <Tab.Screen 
          name="VideoPlayer" 
          component={VideoPlayerScreen}
          options={{
            tabBarLabel: 'Video',
            title: 'Video Player',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}


async function registerForPushNotificationsAsync() {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.log('❌ Notification permissions not granted');
      return;
    }

    console.log('✅ Notification permissions granted');
  } catch (error) {
    console.log('⚠️ Error requesting permissions:', error.message);
  }
}