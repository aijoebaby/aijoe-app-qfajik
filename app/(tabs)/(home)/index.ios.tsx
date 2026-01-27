
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';
import { apiGet, apiPost, isBackendConfigured } from '@/utils/api';
import BackendErrorScreen from '@/components/ui/BackendErrorScreen';
import ConnectionStatus from '@/components/ui/ConnectionStatus';

interface Suggestion {
  type: string;
  text: string;
  action?: string;
}

interface WeatherData {
  temperature: number;
  condition: string;
  description: string;
  city: string;
}

export default function HomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const loadHomeData = useCallback(async () => {
    console.log('[HomeScreen iOS] Loading home data...');
    
    if (!isBackendConfigured()) {
      console.log('[HomeScreen iOS] Backend not configured');
      setError('Backend not configured. Please check your app configuration.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('[HomeScreen iOS] Requesting location permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();

      let weatherData: WeatherData | null = null;

      if (status === 'granted') {
        console.log('[HomeScreen iOS] Getting current location...');
        const location = await Location.getCurrentPositionAsync({});
        console.log('[HomeScreen iOS] Location obtained:', location.coords);
        
        console.log('[HomeScreen iOS] Fetching weather data...');
        const { authenticatedPost } = await import('@/utils/api');
        weatherData = await authenticatedPost<WeatherData>('/api/weather', {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        console.log('[HomeScreen iOS] Weather loaded:', weatherData);
        setWeather(weatherData);
      }

      // Get current time for suggestions
      const currentTime = new Date().toISOString();
      
      console.log('[HomeScreen iOS] Fetching suggestions...');
      const suggestionsResponse = await apiPost<{ suggestions: Suggestion[] }>('/api/suggestions', {
        time: currentTime,
        weather: weatherData || undefined,
        userPreferences: undefined, // TODO: Load user preferences from profile
      });
      console.log('[HomeScreen iOS] Suggestions loaded:', suggestionsResponse);
      setSuggestions(suggestionsResponse.suggestions);

      setLoading(false);
    } catch (err: any) {
      console.error('[HomeScreen iOS] Error loading home data:', err);
      const errorMessage = err.message || 'Failed to load home data';
      setError(errorMessage);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHomeData();
  }, [loadHomeData]);

  const handleSuggestionPress = (suggestion: Suggestion) => {
    console.log('[HomeScreen iOS] Suggestion pressed:', suggestion);
    if (suggestion.action === 'chat') {
      router.push('/chat');
    } else if (suggestion.action === 'music') {
      router.push('/music');
    } else if (suggestion.action === 'bible') {
      router.push('/bible');
    } else if (suggestion.action === 'weather') {
      router.push('/weather');
    }
  };

  if (error && (error.includes('ERR_NGROK') || error.includes('tunnel') || error.includes('Cannot reach'))) {
    return <BackendErrorScreen error={error} onRetry={loadHomeData} />;
  }

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ConnectionStatus onRetry={loadHomeData} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.text }]}>
            Loading your personalized experience...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ConnectionStatus onRetry={loadHomeData} />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Welcome to AIJoe
          </Text>
          <Text style={[styles.subtitle, { color: colors.text }]}>
            Your AI companion
          </Text>
        </View>

        {weather && (
          <View style={[styles.weatherCard, { backgroundColor: colors.card }]}>
            <View style={styles.weatherHeader}>
              <IconSymbol
                ios_icon_name="cloud.sun.fill"
                android_material_icon_name="wb-sunny"
                size={32}
                color={colors.primary}
              />
              <View style={styles.weatherInfo}>
                <Text style={[styles.weatherTemp, { color: colors.text }]}>
                  {Math.round(weather.temperature)}°
                </Text>
                <Text style={[styles.weatherCondition, { color: colors.text }]}>
                  {weather.condition}
                </Text>
              </View>
            </View>
            <Text style={[styles.weatherCity, { color: colors.text }]}>
              {weather.city}
            </Text>
            <Text style={[styles.weatherDescription, { color: colors.text }]}>
              {weather.description}
            </Text>
          </View>
        )}

        {suggestions.length > 0 && (
          <View style={styles.suggestionsSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Suggestions for You
            </Text>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.suggestionCard, { backgroundColor: colors.card }]}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <View style={styles.suggestionContent}>
                  <IconSymbol
                    ios_icon_name="lightbulb.fill"
                    android_material_icon_name="lightbulb"
                    size={24}
                    color={colors.primary}
                  />
                  <Text style={[styles.suggestionText, { color: colors.text }]}>
                    {suggestion.text}
                  </Text>
                </View>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron-right"
                  size={20}
                  color={colors.text}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {error && !error.includes('ERR_NGROK') && (
          <View style={[styles.errorCard, { backgroundColor: '#FF6B6B20' }]}>
            <IconSymbol
              ios_icon_name="exclamationmark.triangle.fill"
              android_material_icon_name="warning"
              size={24}
              color="#FF6B6B"
            />
            <Text style={[styles.errorText, { color: '#FF6B6B' }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={loadHomeData}
            >
              <Text style={[styles.retryButtonText, { color: colors.primary }]}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.7,
  },
  weatherCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  weatherInfo: {
    marginLeft: 12,
  },
  weatherTemp: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  weatherCondition: {
    fontSize: 16,
    opacity: 0.8,
  },
  weatherCity: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  weatherDescription: {
    fontSize: 14,
    opacity: 0.7,
  },
  suggestionsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  suggestionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  suggestionText: {
    fontSize: 16,
    flex: 1,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
  },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
