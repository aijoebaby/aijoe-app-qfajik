
import React, { useState, useEffect, useRef, useCallback } from 'react';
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
import Modal from '@/components/ui/Modal';
import { BACKEND_URL, getBearerToken } from '@/utils/api';

export default function VoiceScreen() {
  console.log('VoiceScreen: Component mounted');
  const theme = useTheme();
  const router = useRouter();
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [wakeWordDetected, setWakeWordDetected] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: '',
    message: '',
    type: 'info' as 'info' | 'success' | 'error' | 'confirm',
  });
  
  const recordingRef = useRef<Audio.Recording | null>(null);
  const listeningIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const showModal = useCallback((title: string, message: string, type: 'info' | 'success' | 'error' | 'confirm' = 'info') => {
    setModalConfig({ title, message, type });
    setModalVisible(true);
  }, []);

  useEffect(() => {
    console.log('VoiceScreen: Requesting audio permissions');
    requestPermissions();
    
    return () => {
      if (listeningIntervalRef.current) {
        clearInterval(listeningIntervalRef.current);
      }
      if (recordingRef.current) {
        recordingRef.current.stopAndUnloadAsync().catch((error) => {
          console.error('VoiceScreen: Error cleaning up recording:', error);
        });
      }
    };
  }, [requestPermissions]);

  const requestPermissions = useCallback(async () => {
    console.log('VoiceScreen: Requesting microphone permission');
    try {
      const { status } = await Audio.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('VoiceScreen: Microphone permission denied');
        showModal(
          'Permission Required',
          'Microphone access is required for voice features.',
          'error'
        );
      } else {
        console.log('VoiceScreen: Microphone permission granted');
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
        });
      }
    } catch (error) {
      console.error('VoiceScreen: Error requesting permissions:', error);
      showModal(
        'Error',
        'Failed to request microphone permissions. Please try again.',
        'error'
      );
    }
  }, [showModal]);

  const startListeningForWakeWord = async () => {
    console.log('VoiceScreen: Starting wake word detection');
    setIsListening(true);
    
    listeningIntervalRef.current = setInterval(async () => {
      try {
        const recording = new Audio.Recording();
        await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
        await recording.startAsync();
        
        setTimeout(async () => {
          await recording.stopAndUnloadAsync();
          const uri = recording.getURI();
          
          if (uri) {
            console.log('VoiceScreen: Checking for wake word');
            await checkForWakeWord(uri);
          }
        }, 3000);
      } catch (error) {
        console.error('VoiceScreen: Error in wake word detection:', error);
      }
    }, 4000);
  };

  const stopListeningForWakeWord = () => {
    console.log('VoiceScreen: Stopping wake word detection');
    if (listeningIntervalRef.current) {
      clearInterval(listeningIntervalRef.current);
      listeningIntervalRef.current = null;
    }
    setIsListening(false);
  };

  const checkForWakeWord = async (audioUri: string) => {
    try {
      console.log('[API] Checking wake word with audio:', audioUri);
      const formData = new FormData();
      const audioFile = {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'audio.m4a',
      } as any;
      formData.append('audio', audioFile);

      const token = await getBearerToken();
      
      if (!token) {
        console.error('[API] No authentication token found');
        showModal('Authentication Error', 'Please sign in to use voice features.', 'error');
        return;
      }

      console.log('[API] Calling:', `${BACKEND_URL}/api/voice/wake-word`);
      const response = await fetch(`${BACKEND_URL}/api/voice/wake-word`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[API] Wake word check failed:', response.status, errorText);
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('[API] Wake word check result:', data);

      if (data.detected) {
        console.log('VoiceScreen: Wake word detected!');
        setWakeWordDetected(true);
        stopListeningForWakeWord();
        startRecording();
      }
    } catch (error) {
      console.error('VoiceScreen: Error checking wake word:', error);
      // Don't show error modal for wake word detection failures - just continue listening
    }
  };

  const startRecording = async () => {
    console.log('VoiceScreen: Starting recording');
    try {
      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;
      setIsRecording(true);
      console.log('VoiceScreen: Recording started');
    } catch (error) {
      console.error('VoiceScreen: Error starting recording:', error);
    }
  };

  const stopRecording = async () => {
    console.log('VoiceScreen: Stopping recording');
    if (!recordingRef.current || !isRecording) {
      console.log('VoiceScreen: No recording to stop');
      return;
    }

    setLoading(true);

    try {
      await recordingRef.current.stopAndUnloadAsync();
      const uri = recordingRef.current.getURI();
      console.log('VoiceScreen: Recording stopped, URI:', uri);
      recordingRef.current = null;
      setIsRecording(false);

      if (uri) {
        await transcribeAudio(uri);
      }
    } catch (error) {
      console.error('VoiceScreen: Error stopping recording:', error);
      setLoading(false);
      setIsRecording(false);
    }
  };

  const transcribeAudio = async (audioUri: string) => {
    console.log('[API] Transcribing audio');
    try {
      const formData = new FormData();
      const audioFile = {
        uri: audioUri,
        type: 'audio/m4a',
        name: 'audio.m4a',
      } as any;
      formData.append('audio', audioFile);

      const token = await getBearerToken();
      
      if (!token) {
        console.error('[API] No authentication token found');
        showModal('Authentication Error', 'Please sign in to use voice features.', 'error');
        setLoading(false);
        return;
      }

      console.log('[API] Calling:', `${BACKEND_URL}/api/voice/transcribe`);
      const response = await fetch(`${BACKEND_URL}/api/voice/transcribe`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('[API] Transcription failed:', response.status, errorText);
        throw new Error(`API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('[API] Transcription received:', data.transcription);
      setTranscription(data.transcription);

      await sendToAI(data.transcription);
    } catch (error) {
      console.error('VoiceScreen: Error transcribing audio:', error);
      showModal(
        'Transcription Error',
        'Failed to transcribe audio. Please try again.',
        'error'
      );
      setLoading(false);
    }
  };

  const sendToAI = async (message: string) => {
    console.log('[API] Sending to AI:', message);
    try {
      const { authenticatedPost } = await import('@/utils/api');
      const chatResponse = await authenticatedPost<{ response: string; suggestedActions?: string[] }>('/api/chat', {
        message,
        conversationHistory: [],
        context: {
          time: new Date().toISOString(),
          isVoice: true,
        },
      });
      
      setResponse(chatResponse.response);
      console.log('[API] AI response received');

      await speakResponse(chatResponse.response);
    } catch (error) {
      console.error('VoiceScreen: Error sending to AI:', error);
      showModal(
        'AI Error',
        'Failed to get response from AI. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
      setWakeWordDetected(false);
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
    setWakeWordDetected(false);
  };

  const toggleWakeWordListening = () => {
    if (isListening) {
      stopListeningForWakeWord();
    } else {
      startListeningForWakeWord();
    }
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

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />

      <View style={styles.content}>
        <View style={styles.avatarContainer}>
          <View style={[styles.avatar, { backgroundColor: cardBackground }]}>
            <IconSymbol
              ios_icon_name="person.circle.fill"
              android_material_icon_name="account-circle"
              size={120}
              color="#007AFF"
            />
          </View>
          {isListening && (
            <View style={styles.statusIndicator}>
              <Text style={[styles.statusText, { color: '#FF9500' }]}>
                Listening for &quot;Hey Joey&quot;...
              </Text>
            </View>
          )}
          {wakeWordDetected && (
            <View style={styles.statusIndicator}>
              <Text style={[styles.statusText, { color: '#34C759' }]}>
                Wake word detected!
              </Text>
            </View>
          )}
          {isSpeaking && (
            <View style={styles.statusIndicator}>
              <Text style={[styles.statusText, { color: textColor }]}>
                Speaking...
              </Text>
            </View>
          )}
        </View>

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

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Processing...
            </Text>
          </View>
        )}

        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.wakeWordButton,
              { backgroundColor: isListening ? '#FF9500' : '#007AFF' },
            ]}
            onPress={toggleWakeWordListening}
            disabled={loading || isRecording}
          >
            <IconSymbol
              ios_icon_name={isListening ? 'waveform' : 'ear'}
              android_material_icon_name={isListening ? 'graphic-eq' : 'hearing'}
              size={32}
              color="#FFFFFF"
            />
            <Text style={styles.wakeWordButtonText}>
              {isListening ? 'Stop Listening' : 'Listen for Wake Word'}
            </Text>
          </TouchableOpacity>

          <Text style={[styles.orText, { color: theme.dark ? '#98989D' : '#666' }]}>
            or
          </Text>

          {!isRecording ? (
            <TouchableOpacity
              style={[styles.recordButton, { backgroundColor: '#FF3B30' }]}
              onPress={startRecording}
              disabled={loading || isListening}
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
  statusIndicator: {
    marginTop: 16,
  },
  statusText: {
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
  wakeWordButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 25,
    marginBottom: 20,
  },
  wakeWordButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 12,
  },
  orText: {
    fontSize: 14,
    marginBottom: 20,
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
