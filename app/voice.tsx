
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { Audio } from 'expo-av';
import * as Speech from 'expo-speech';

export default function VoiceScreen() {
  console.log('VoiceScreen: Component mounted');
  const theme = useTheme();
  const router = useRouter();
  const [isRecording, setIsRecording] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [transcription, setTranscription] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('VoiceScreen: Requesting audio permissions');
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    console.log('VoiceScreen: Requesting microphone permission');
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('VoiceScreen: Microphone permission denied');
      } else {
        console.log('VoiceScreen: Microphone permission granted');
      }
    } catch (error) {
      console.error('VoiceScreen: Error requesting permissions:', error);
    }
  };

  const startRecording = async () => {
    console.log('VoiceScreen: Starting recording');
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const { recording: newRecording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(newRecording);
      setIsRecording(true);
      console.log('VoiceScreen: Recording started');
    } catch (error) {
      console.error('VoiceScreen: Error starting recording:', error);
    }
  };

  const stopRecording = async () => {
    console.log('VoiceScreen: Stopping recording');
    if (!recording) {
      console.log('VoiceScreen: No recording to stop');
      return;
    }

    setIsRecording(false);
    setLoading(true);

    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log('VoiceScreen: Recording stopped, URI:', uri);

      // TODO: Backend Integration - Send audio to speech-to-text service
      // For now, simulate transcription
      const mockTranscription = 'This is a simulated transcription of your voice input.';
      setTranscription(mockTranscription);
      console.log('VoiceScreen: Transcription received');

      // Send to AI for response
      const { authenticatedPost } = await import('@/utils/api');
      const chatResponse = await authenticatedPost<{ response: string; suggestedActions?: string[] }>('/api/chat', {
        message: mockTranscription,
        conversationHistory: [],
        context: {
          time: new Date().toISOString(),
          isVoice: true,
        },
      });
      setResponse(chatResponse.response);
      console.log('VoiceScreen: AI response received');

      // Speak the response
      speakResponse(chatResponse.response);
    } catch (error) {
      console.error('VoiceScreen: Error stopping recording:', error);
    } finally {
      setRecording(null);
      setLoading(false);
    }
  };

  const speakResponse = async (text: string) => {
    console.log('VoiceScreen: Speaking response');
    setIsSpeaking(true);
    try {
      await Speech.speak(text, {
        language: 'en-US',
        pitch: 1.0,
        rate: 0.9,
        onDone: () => {
          console.log('VoiceScreen: Finished speaking');
          setIsSpeaking(false);
        },
        onError: (error) => {
          console.error('VoiceScreen: Speech error:', error);
          setIsSpeaking(false);
        },
      });
    } catch (error) {
      console.error('VoiceScreen: Error speaking:', error);
      setIsSpeaking(false);
    }
  };

  const stopSpeaking = () => {
    console.log('VoiceScreen: Stopping speech');
    Speech.stop();
    setIsSpeaking(false);
  };

  const clearConversation = () => {
    console.log('VoiceScreen: Clearing conversation');
    setTranscription('');
    setResponse('');
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Voice Assistant',
          headerBackTitle: 'Back',
          headerRight: () => (
            <TouchableOpacity onPress={clearConversation}>
              <IconSymbol
                ios_icon_name="trash"
                android_material_icon_name="delete"
                size={22}
                color={textColor}
              />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.content}>
        {/* Avatar */}
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: cardBackground }]}>
            <IconSymbol
              ios_icon_name="person.circle.fill"
              android_material_icon_name="account-circle"
              size={120}
              color="#007AFF"
            />
          </View>
          {isSpeaking && (
            <View style={styles.speakingIndicator}>
              <Text style={[styles.speakingText, { color: textColor }]}>
                Speaking...
              </Text>
            </View>
          )}
        </View>

        {/* Transcription */}
        {transcription && (
          <View style={[styles.messageCard, { backgroundColor: cardBackground }]}>
            <Text style={[styles.messageLabel, { color: theme.dark ? '#98989D' : '#666' }]}>
              You said:
            </Text>
            <Text style={[styles.messageText, { color: textColor }]}>
              {transcription}
            </Text>
          </View>
        )}

        {/* Response */}
        {response && (
          <View style={[styles.messageCard, { backgroundColor: cardBackground }]}>
            <Text style={[styles.messageLabel, { color: theme.dark ? '#98989D' : '#666' }]}>
              AIJoe says:
            </Text>
            <Text style={[styles.messageText, { color: textColor }]}>
              {response}
            </Text>
          </View>
        )}

        {/* Loading */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Processing...
            </Text>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          {!isRecording ? (
            <TouchableOpacity
              style={[styles.recordButton, { backgroundColor: '#FF3B30' }]}
              onPress={startRecording}
              disabled={loading}
            >
              <IconSymbol
                ios_icon_name="mic.fill"
                android_material_icon_name="mic"
                size={48}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.recordButton, styles.recordingButton, { backgroundColor: '#FF3B30' }]}
              onPress={stopRecording}
            >
              <IconSymbol
                ios_icon_name="stop.fill"
                android_material_icon_name="stop"
                size={48}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          )}

          <Text style={[styles.instructionText, { color: textColor }]}>
            {isRecording ? 'Tap to stop recording' : 'Tap to start speaking'}
          </Text>

          {isSpeaking && (
            <TouchableOpacity
              style={[styles.stopSpeakingButton, { backgroundColor: cardBackground }]}
              onPress={stopSpeaking}
            >
              <Text style={[styles.stopSpeakingText, { color: textColor }]}>
                Stop Speaking
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 48 : 20,
  },
  avatarContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  avatar: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  speakingIndicator: {
    marginTop: 16,
  },
  speakingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  messageCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  messageLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 8,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
  },
  controls: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 40,
  },
  recordButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  recordingButton: {
    transform: [{ scale: 1.1 }],
  },
  instructionText: {
    fontSize: 16,
    marginTop: 20,
    textAlign: 'center',
  },
  stopSpeakingButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  stopSpeakingText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
