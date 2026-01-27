
import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import { StreamdownRN } from 'streamdown-rn';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function ChatScreen() {
  console.log('ChatScreen: Component mounted');
  const theme = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    console.log('ChatScreen: Loading chat history');
    loadChatHistory();
  }, []);

  const loadChatHistory = async () => {
    console.log('ChatScreen: Fetching chat history from backend');
    try {
      const { authenticatedGet } = await import('@/utils/api');
      const history = await authenticatedGet<Array<{ id: string; message: string; response: string; timestamp: string; context?: any }>>('/api/chat/history');
      
      const formattedHistory: Message[] = [];
      history.forEach((item) => {
        formattedHistory.push({
          id: `${item.id}-user`,
          role: 'user',
          content: item.message,
          timestamp: new Date(item.timestamp),
        });
        formattedHistory.push({
          id: `${item.id}-assistant`,
          role: 'assistant',
          content: item.response,
          timestamp: new Date(item.timestamp),
        });
      });

      if (formattedHistory.length === 0) {
        formattedHistory.push({
          id: '1',
          role: 'assistant',
          content: 'Hello! I&apos;m AIJoe, your personal AI assistant. How can I help you today?',
          timestamp: new Date(),
        });
      }

      setMessages(formattedHistory);
      console.log('ChatScreen: Chat history loaded');
    } catch (error) {
      console.error('ChatScreen: Error loading chat history:', error);
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: 'Hello! I&apos;m AIJoe, your personal AI assistant. How can I help you today?',
          timestamp: new Date(),
        },
      ]);
    }
  };

  const sendMessage = async () => {
    console.log('ChatScreen: Sending message:', inputText);
    if (!inputText.trim()) {
      console.log('ChatScreen: Empty message, not sending');
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const conversationHistory = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const { authenticatedPost } = await import('@/utils/api');
      const response = await authenticatedPost<{ response: string; suggestedActions?: string[] }>('/api/chat', {
        message: inputText,
        conversationHistory,
        context: {
          time: new Date().toISOString(),
        },
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      console.log('ChatScreen: Response received and added');

      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    } catch (error) {
      console.error('ChatScreen: Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = async () => {
    console.log('ChatScreen: Clearing chat history');
    try {
      const { authenticatedDelete } = await import('@/utils/api');
      await authenticatedDelete('/api/chat/history');
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: 'Chat history cleared. How can I help you?',
          timestamp: new Date(),
        },
      ]);
      console.log('ChatScreen: Chat history cleared');
    } catch (error) {
      console.error('ChatScreen: Error clearing history:', error);
    }
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const userMessageBg = '#007AFF';
  const assistantMessageBg = theme.dark ? '#2C2C2E' : '#E5E5EA';

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={100}
    >
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Chat with AIJoe',
          headerBackTitle: 'Back',
          headerRight: () => (
            <TouchableOpacity onPress={clearHistory}>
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

      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.role === 'user' ? styles.userMessage : styles.assistantMessage,
              {
                backgroundColor: message.role === 'user' ? userMessageBg : assistantMessageBg,
              },
            ]}
          >
            {message.role === 'assistant' ? (
              <StreamdownRN theme={theme.dark ? 'dark' : 'light'}>
                {message.content}
              </StreamdownRN>
            ) : (
              <Text
                style={[
                  styles.messageText,
                  { color: message.role === 'user' ? '#FFFFFF' : textColor },
                ]}
              >
                {message.content}
              </Text>
            )}
          </View>
        ))}
        {loading && (
          <View style={[styles.messageBubble, styles.assistantMessage, { backgroundColor: assistantMessageBg }]}>
            <ActivityIndicator size="small" color={textColor} />
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: cardBackground }]}>
        <TextInput
          style={[styles.input, { color: textColor }]}
          placeholder="Type your message..."
          placeholderTextColor={theme.dark ? '#98989D' : '#666'}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, { opacity: inputText.trim() ? 1 : 0.5 }]}
          onPress={sendMessage}
          disabled={!inputText.trim() || loading}
        >
          <IconSymbol
            ios_icon_name="arrow.up.circle.fill"
            android_material_icon_name="send"
            size={32}
            color="#007AFF"
          />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 12,
  },
  userMessage: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  sendButton: {
    marginLeft: 8,
    padding: 4,
  },
});
