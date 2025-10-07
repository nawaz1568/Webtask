// screens/VideoPlayerScreen.js
// Using expo-av - Works with Expo Go (no build needed!)
import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, Dimensions, ScrollView, Alert, Platform } from 'react-native';
import { Video, ResizeMode, Audio } from 'expo-av';

const SCREEN_WIDTH = Dimensions.get('window').width;

export default function VideoPlayerScreen() {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentStream, setCurrentStream] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);

  // Multiple video streams
  const videoStreams = [
    {
      name: 'Big Buck Bunny',
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    },
    {
      name: 'Elephant Dream',
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    },
    {
      name: 'For Bigger Blazes',
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    },
    {
      name: 'Sintel',
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    },
  ];

  // Set up audio mode for background playback
  useEffect(() => {
    setupAudio();
  }, []);

  const setupAudio = async () => {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.log('Audio setup error:', error);
    }
  };

  // Play/Pause toggle
  const togglePlayPause = async () => {
    try {
      if (videoRef.current) {
        if (isPlaying) {
          await videoRef.current.pauseAsync();
        } else {
          await videoRef.current.playAsync();
        }
      }
    } catch (error) {
      console.log('Play/Pause error:', error);
    }
  };

  // Mute/Unmute toggle
  const toggleMute = async () => {
    try {
      if (videoRef.current) {
        await videoRef.current.setIsMutedAsync(!isMuted);
        setIsMuted(!isMuted);
      }
    } catch (error) {
      console.log('Mute error:', error);
    }
  };

  // Seek forward
  const seekForward = async () => {
    try {
      if (videoRef.current && duration) {
        const newPosition = Math.min(currentTime + 10000, duration);
        await videoRef.current.setPositionAsync(newPosition);
      }
    } catch (error) {
      console.log('Seek error:', error);
    }
  };

  // Seek backward
  const seekBackward = async () => {
    try {
      if (videoRef.current) {
        const newPosition = Math.max(currentTime - 10000, 0);
        await videoRef.current.setPositionAsync(newPosition);
      }
    } catch (error) {
      console.log('Seek error:', error);
    }
  };

  // Switch video stream
  const switchStream = async (index) => {
    try {
      if (videoRef.current) {
        setIsBuffering(true);
        await videoRef.current.unloadAsync();
        setCurrentStream(index);
        await videoRef.current.loadAsync(
          { uri: videoStreams[index].uri },
          { shouldPlay: true }
        );
        setIsPlaying(true);
        setCurrentTime(0);
      }
    } catch (error) {
      console.log('Switch stream error:', error);
      Alert.alert('Error', 'Failed to load video stream');
    } finally {
      setIsBuffering(false);
    }
  };

  // Format time for display
  const formatTime = (milliseconds) => {
    if (!milliseconds) return '0:00';
    const totalSeconds = Math.floor(milliseconds / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Video playback status handler
  const onPlaybackStatusUpdate = (status) => {
    if (status.isLoaded) {
      setCurrentTime(status.positionMillis || 0);
      setDuration(status.durationMillis || 0);
      setIsPlaying(status.isPlaying);
      setIsBuffering(status.isBuffering || false);
    }
  };

  // Show PiP info
  const showPiPInfo = () => {
    Alert.alert(
      '📺 Picture-in-Picture Info',
      Platform.OS === 'android'
        ? 'To enable PiP:\n\n1. Play the video\n2. Press the Home button\n3. Video will float!\n\n⚠️ Note: expo-av has limited PiP support. For full PiP features, use react-native-video with a development build.'
        : 'To enable PiP on iOS:\n\n1. Play the video\n2. Swipe up or press Home\n3. Video continues playing\n\n⚠️ Note: Full PiP requires react-native-video with a development build.',
      [{ text: 'Got it!' }]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.videoContainer}>
        {/* Video Player */}
        <Video
          ref={videoRef}
          source={{ uri: videoStreams[currentStream].uri }}
          style={styles.video}
          resizeMode={ResizeMode.CONTAIN}
          useNativeControls={false}
          onPlaybackStatusUpdate={onPlaybackStatusUpdate}
          shouldPlay={false}
        />

        {/* Buffering Indicator */}
        {isBuffering && (
          <View style={styles.bufferingOverlay}>
            <Text style={styles.bufferingText}>⏳ Loading...</Text>
          </View>
        )}

        {/* Video Info */}
        <View style={styles.infoContainer}>
          <Text style={styles.streamName}>
            🎬 {videoStreams[currentStream].name}
          </Text>
          <Text style={styles.timeText}>
            {formatTime(currentTime)} / {formatTime(duration)}
          </Text>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View 
            style={[
              styles.progressBar, 
              { 
                width: duration 
                  ? `${(currentTime / duration) * 100}%` 
                  : '0%' 
              }
            ]} 
          />
        </View>

        {/* Control Buttons */}
        <View style={styles.controlsContainer}>
          {/* Seek Backward */}
          <TouchableOpacity 
            style={styles.controlButton} 
            onPress={seekBackward}
            disabled={!duration}
          >
            <Text style={styles.controlText}>⏪ -10s</Text>
          </TouchableOpacity>

          {/* Play/Pause */}
          <TouchableOpacity 
            style={[styles.controlButton, styles.playButton]} 
            onPress={togglePlayPause}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? '⏸️ Pause' : '▶️ Play'}
            </Text>
          </TouchableOpacity>

          {/* Seek Forward */}
          <TouchableOpacity 
            style={styles.controlButton} 
            onPress={seekForward}
            disabled={!duration}
          >
            <Text style={styles.controlText}>⏩ +10s</Text>
          </TouchableOpacity>
        </View>

        {/* Additional Controls */}
        <View style={styles.additionalControls}>
          {/* Mute Button */}
          <TouchableOpacity 
            style={styles.smallButton} 
            onPress={toggleMute}
          >
            <Text style={styles.smallButtonText}>
              {isMuted ? '🔇 Unmute' : '🔊 Mute'}
            </Text>
          </TouchableOpacity>

          {/* PiP Info Button */}
          <TouchableOpacity 
            style={styles.smallButton} 
            onPress={showPiPInfo}
          >
            <Text style={styles.smallButtonText}>
              📺 PiP Info
            </Text>
          </TouchableOpacity>
        </View>

        {/* Quick Start Guide */}
        <View style={styles.quickStartBox}>
          <Text style={styles.quickStartTitle}>🚀 Quick Start:</Text>
          <Text style={styles.quickStartText}>
            1. Select a video below{'\n'}
            2. Tap Play ▶️{'\n'}
            3. Press Home button to test background playback{'\n'}
            4. Audio continues playing! 🎵
          </Text>
        </View>

        {/* Background Playback Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoBoxTitle}>🎵 Background Audio Playback</Text>
          <Text style={styles.infoBoxText}>
            • Audio continues when you minimize the app{'\n'}
            • Works when screen is locked{'\n'}
            • Switch to other apps while listening{'\n'}
            • Perfect for music videos and podcasts!
          </Text>
        </View>

        {/* Stream Selector */}
        <View style={styles.streamSelector}>
          <Text style={styles.sectionTitle}>📺 Choose Your Video:</Text>
          {videoStreams.map((stream, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.streamButton,
                currentStream === index && styles.activeStreamButton
              ]}
              onPress={() => switchStream(index)}
              disabled={isBuffering}
            >
              <Text style={[
                styles.streamButtonText,
                currentStream === index && styles.activeStreamButtonText
              ]}>
                {currentStream === index ? '▶️ ' : ''}{stream.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Features List */}
        <View style={styles.instructions}>
          <Text style={styles.instructionTitle}>✨ Features:</Text>
          <Text style={styles.instructionText}>✅ Play/Pause video controls</Text>
          <Text style={styles.instructionText}>✅ Seek forward/backward (±10s)</Text>
          <Text style={styles.instructionText}>✅ Volume mute/unmute</Text>
          <Text style={styles.instructionText}>✅ Multiple HD video streams</Text>
          <Text style={styles.instructionText}>✅ Progress bar with time display</Text>
          <Text style={styles.instructionText}>✅ 🎵 Background audio playback</Text>
          <Text style={styles.instructionText}>✅ 📱 Works with Expo Go (no build needed!)</Text>
          <Text style={styles.instructionText}>✅ 🔄 Switch videos seamlessly</Text>
        </View>

        {/* Expo Go Notice */}
        <View style={styles.expoNotice}>
          <Text style={styles.expoNoticeTitle}>✅ Works with Expo Go!</Text>
          <Text style={styles.expoNoticeText}>
            This version uses expo-av and works immediately without building.
            Scan the QR code with Expo Go to test!
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  videoContainer: {
    flex: 1,
  },
  video: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * (9/16),
    backgroundColor: '#000',
  },
  bufferingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_WIDTH * (9/16),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  bufferingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streamName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  timeText: {
    color: '#aaa',
    fontSize: 14,
  },
  progressContainer: {
    height: 4,
    backgroundColor: '#333',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#007AFF',
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  controlButton: {
    padding: 15,
    backgroundColor: '#333',
    borderRadius: 10,
    minWidth: 80,
    alignItems: 'center',
  },
  playButton: {
    backgroundColor: '#007AFF',
    minWidth: 100,
  },
  controlText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  playButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  additionalControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  smallButton: {
    padding: 12,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    minWidth: 140,
    alignItems: 'center',
  },
  smallButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  quickStartBox: {
    margin: 15,
    padding: 15,
    backgroundColor: '#065f46',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  quickStartTitle: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  quickStartText: {
    color: '#d1fae5',
    fontSize: 14,
    lineHeight: 22,
  },
  infoBox: {
    margin: 15,
    padding: 15,
    backgroundColor: '#1e3a8a',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  infoBoxTitle: {
    color: '#60a5fa',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoBoxText: {
    color: '#dbeafe',
    fontSize: 14,
    lineHeight: 22,
  },
  streamSelector: {
    padding: 20,
    backgroundColor: '#0a0a0a',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  streamButton: {
    padding: 15,
    backgroundColor: '#2a2a2a',
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#2a2a2a',
  },
  activeStreamButton: {
    backgroundColor: '#007AFF20',
    borderColor: '#007AFF',
  },
  streamButtonText: {
    color: '#aaa',
    fontSize: 16,
    textAlign: 'center',
  },
  activeStreamButtonText: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
  instructions: {
    padding: 20,
    backgroundColor: '#0a0a0a',
  },
  instructionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  instructionText: {
    color: '#aaa',
    fontSize: 14,
    marginBottom: 5,
    paddingLeft: 10,
  },
  expoNotice: {
    margin: 15,
    marginBottom: 30,
    padding: 15,
    backgroundColor: '#065f46',
    borderRadius: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  expoNoticeTitle: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  expoNoticeText: {
    color: '#d1fae5',
    fontSize: 14,
    lineHeight: 20,
  },
});