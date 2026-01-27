
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';
import { BACKEND_URL, isBackendConfigured } from '@/utils/api';

interface ConnectionStatusProps {
  onRetry?: () => void;
}

export default function ConnectionStatus({ onRetry }: ConnectionStatusProps) {
  const { colors } = useTheme();
  const [isChecking, setIsChecking] = useState(false);
  const [status, setStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [errorMessage, setErrorMessage] = useState('');

  const checkConnection = async () => {
    console.log('[ConnectionStatus] Checking backend connection...');
    setIsChecking(true);
    setStatus('checking');

    if (!isBackendConfigured()) {
      console.log('[ConnectionStatus] Backend not configured');
      setStatus('error');
      setErrorMessage('Backend URL not configured');
      setIsChecking(false);
      return;
    }

    try {
      console.log('[ConnectionStatus] Attempting to connect to:', BACKEND_URL);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(`${BACKEND_URL}/health`, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('[ConnectionStatus] Response status:', response.status);

      if (response.ok) {
        console.log('[ConnectionStatus] Connection successful');
        setStatus('connected');
        setErrorMessage('');
      } else {
        console.log('[ConnectionStatus] Connection failed with status:', response.status);
        setStatus('error');
        setErrorMessage(`Server returned status ${response.status}`);
      }
    } catch (error: any) {
      console.error('[ConnectionStatus] Connection error:', error);
      setStatus('error');
      
      const errorMsg = error.message || String(error);
      if (errorMsg.includes('ERR_NGROK') || errorMsg.includes('3200')) {
        setErrorMessage('ERR_NGROK_3200: Tunnel expired');
      } else if (errorMsg.includes('AbortError') || errorMsg.includes('timeout')) {
        setErrorMessage('Connection timeout');
      } else if (errorMsg.includes('Network request failed')) {
        setErrorMessage('Network error');
      } else {
        setErrorMessage('Cannot reach server');
      }
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    checkConnection();
  }, []);

  const handleRetry = () => {
    console.log('[ConnectionStatus] User requested retry');
    checkConnection();
    if (onRetry) {
      onRetry();
    }
  };

  if (status === 'connected') {
    return null;
  }

  const statusColor = status === 'checking' ? '#FFA500' : '#FF6B6B';
  const statusIcon = status === 'checking' ? 'sync' : 'warning';
  const statusText = status === 'checking' ? 'Checking connection...' : errorMessage;

  return (
    <View style={[styles.container, { backgroundColor: statusColor }]}>
      <View style={styles.content}>
        <IconSymbol
          ios_icon_name={status === 'checking' ? 'arrow.clockwise' : 'exclamationmark.triangle.fill'}
          android_material_icon_name={statusIcon}
          size={20}
          color="#FFFFFF"
        />
        <Text style={styles.text}>{statusText}</Text>
      </View>
      {status === 'error' && (
        <TouchableOpacity
          style={styles.retryButton}
          onPress={handleRetry}
          disabled={isChecking}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 6,
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
