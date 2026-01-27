
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';
import { BACKEND_URL, isBackendConfigured } from '@/utils/api';

interface BackendErrorScreenProps {
  error?: string;
  onRetry?: () => void;
}

export default function BackendErrorScreen({ error, onRetry }: BackendErrorScreenProps) {
  const { colors } = useTheme();

  const errorMessage = error || 'Unable to connect to backend server';
  const isNgrokError = errorMessage.includes('ERR_NGROK') || errorMessage.includes('3200');

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
    >
      <View style={styles.iconContainer}>
        <IconSymbol
          ios_icon_name="exclamationmark.triangle.fill"
          android_material_icon_name="warning"
          size={64}
          color="#FF6B6B"
        />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>
        Connection Error
      </Text>

      <Text style={[styles.message, { color: colors.text }]}>
        {errorMessage}
      </Text>

      {isNgrokError && (
        <View style={[styles.infoBox, { backgroundColor: colors.card }]}>
          <Text style={[styles.infoTitle, { color: colors.text }]}>
            What is ERR_NGROK_3200?
          </Text>
          <Text style={[styles.infoText, { color: colors.text }]}>
            This error means the backend server tunnel has expired or is no longer active.
          </Text>
        </View>
      )}

      <View style={[styles.detailsBox, { backgroundColor: colors.card }]}>
        <Text style={[styles.detailsTitle, { color: colors.text }]}>
          Backend Configuration
        </Text>
        <Text style={[styles.detailsText, { color: colors.text }]}>
          Status: {isBackendConfigured() ? '✅ Configured' : '❌ Not Configured'}
        </Text>
        <Text style={[styles.detailsText, { color: colors.text }]} numberOfLines={2}>
          URL: {BACKEND_URL || 'Not set'}
        </Text>
      </View>

      <View style={[styles.solutionsBox, { backgroundColor: colors.card }]}>
        <Text style={[styles.solutionsTitle, { color: colors.text }]}>
          Possible Solutions:
        </Text>
        <Text style={[styles.solutionItem, { color: colors.text }]}>
          • Check your internet connection
        </Text>
        <Text style={[styles.solutionItem, { color: colors.text }]}>
          • The backend server may need to be restarted
        </Text>
        <Text style={[styles.solutionItem, { color: colors.text }]}>
          • The tunnel URL may have expired
        </Text>
        <Text style={[styles.solutionItem, { color: colors.text }]}>
          • Contact support if the issue persists
        </Text>
      </View>

      {onRetry && (
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: '#4A90E2' }]}
          onPress={onRetry}
        >
          <IconSymbol
            ios_icon_name="arrow.clockwise"
            android_material_icon_name="refresh"
            size={20}
            color="#FFFFFF"
          />
          <Text style={styles.retryButtonText}>Retry Connection</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100%',
  },
  iconContainer: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    opacity: 0.8,
  },
  infoBox: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    opacity: 0.8,
    lineHeight: 20,
  },
  detailsBox: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 4,
  },
  solutionsBox: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  solutionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  solutionItem: {
    fontSize: 14,
    opacity: 0.8,
    marginBottom: 8,
    lineHeight: 20,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
