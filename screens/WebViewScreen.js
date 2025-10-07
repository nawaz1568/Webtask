import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import * as Notifications from 'expo-notifications';

export default function WebViewScreen() {
  const [loading, setLoading] = useState(true);
  const scheduleNotification = async (title, body, delaySeconds) => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: title,
          body: body,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: {
          seconds: delaySeconds,
        },
      });
      
      Alert.alert('Success', `Notification "${title}" will appear in ${delaySeconds} seconds!`);
    } catch (error) {
      console.error('Error scheduling notification:', error);
      Alert.alert('Error', 'Failed to schedule notification');
    }
  };

 
  const handleNotification1 = () => {
    scheduleNotification(
      'Welcome Notification! 🎉',
      'This is your first notification. Thanks for using the app!',
      3
    );
  };
  const handleNotification2 = () => {
    scheduleNotification(
      'Reminder Alert! ⏰',
      'This is your second notification. Don\'t forget to check the video player!',
      5
    );
  };
  const handleLoadEnd = () => {
    setLoading(false);
    
    scheduleNotification(
      'Page Loaded! ✅',
      'The website has finished loading successfully!',
      2
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.webviewContainer}>
        <WebView
          source={{ uri: 'https://www.wikipedia.org' }}
          style={styles.webview}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={handleLoadEnd}
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#007AFF" />
              <Text style={styles.loadingText}>Loading website...</Text>
            </View>
          )}
        />
        
        {loading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        )}
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.button1]} 
          onPress={handleNotification1}
        >
          <Text style={styles.buttonText}>📢 Send Welcome Notification</Text>
          <Text style={styles.buttonSubtext}>(3 seconds delay)</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.button2]} 
          onPress={handleNotification2}
        >
          <Text style={styles.buttonText}>⏰ Send Reminder Notification</Text>
          <Text style={styles.buttonSubtext}>(5 seconds delay)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  buttonContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  button: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  button1: {
    backgroundColor: '#007AFF',
  },
  button2: {
    backgroundColor: '#34C759',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonSubtext: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    opacity: 0.9,
  },
});