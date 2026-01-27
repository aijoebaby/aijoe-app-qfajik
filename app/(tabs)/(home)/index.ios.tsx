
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
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { IconSymbol } from '@/components/IconSymbol';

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
  console.log('HomeScreen (iOS): Component mounted');
  const router = useRouter();
  const theme = useTheme();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [dailyVerse, setDailyVerse] = useState<{ verse: string; reference: string } | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchWeather = useCallback(async () => {
    console.log('HomeScreen (iOS): Fetching weather');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('HomeScreen (iOS): Location permission denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { authenticatedPost } = await import('@/utils/api');
      const weatherData = await authenticatedPost<WeatherData>('/api/weather', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setWeather(weatherData);
      console.log('HomeScreen (iOS): Weather fetched successfully');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching weather:', error);
    }
  }, []);

  const fetchDailyVerse = useCallback(async () => {
    console.log('HomeScreen (iOS): Fetching daily verse');
    try {
      const { authenticatedGet } = await import('@/utils/api');
      const verse = await authenticatedGet<{ verse: string; reference: string }>('/api/bible/daily');
      setDailyVerse(verse);
      console.log('HomeScreen (iOS): Daily verse fetched successfully');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching daily verse:', error);
    }
  }, []);

  const fetchSuggestions = useCallback(async () => {
    console.log('HomeScreen (iOS): Fetching suggestions');
    try {
      const { authenticatedPost } = await import('@/utils/api');
      const suggestionsData = await authenticatedPost<{ suggestions: Suggestion[] }>('/api/suggestions', {
        context: {
          time: new Date().toISOString(),
          recentActivity: [],
        },
      });
      setSuggestions(suggestionsData.suggestions || []);
      console.log('HomeScreen (iOS): Suggestions fetched successfully');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching suggestions:', error);
    }
  }, []);

  const loadHomeData = useCallback(async () => {
    console.log('HomeScreen (iOS): Loading home data');
    setLoading(true);
    try {
      await Promise.all([
        fetchWeather(),
        fetchDailyVerse(),
        fetchSuggestions(),
      ]);
    } catch (error) {
      console.error('HomeScreen (iOS): Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  }, [fetchWeather, fetchDailyVerse, fetchSuggestions]);

  useEffect(() => {
    console.log('HomeScreen (iOS): Initial data load');
    loadHomeData();
  }, [loadHomeData]);

  const handleSuggestionPress = (suggestion: Suggestion) => {
    console.log('HomeScreen (iOS): Suggestion pressed:', suggestion);
    if (suggestion.action === 'chat') {
      router.push('/chat');
    } else if (suggestion.action === 'voice') {
      router.push('/voice');
    } else if (suggestion.action === 'music') {
      router.push('/music');
    } else if (suggestion.action === 'bible') {
      router.push('/bible');
    } else if (suggestion.action === 'weather') {
      router.push('/weather');
    }
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: textColor }]}>
            Hello!
          </Text>
          <Text style={[styles.subtitle, { color: theme.dark ? '#98989D' : '#666' }]}>
            I&apos;m AIJoe, your personal assistant
          </Text>
        </View>

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: '#007AFF' }]}
            onPress={() => router.push('/voice')}
          >
            <IconSymbol
              ios_icon_name="mic.fill"
              android_material_icon_name="mic"
              size={32}
              color="#FFFFFF"
            />
            <Text style={styles.quickActionText}>Voice</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: '#34C759' }]}
            onPress={() => router.push('/chat')}
          >
            <IconSymbol
              ios_icon_name="message.fill"
              android_material_icon_name="chat"
              size={32}
              color="#FFFFFF"
            />
            <Text style={styles.quickActionText}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: '#FF9500' }]}
            onPress={() => router.push('/music')}
          >
            <IconSymbol
              ios_icon_name="music.note"
              android_material_icon_name="music-note"
              size={32}
              color="#FFFFFF"
            />
            <Text style={styles.quickActionText}>Music</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.quickActionButton, { backgroundColor: '#5856D6' }]}
            onPress={() => router.push('/bible')}
          >
            <IconSymbol
              ios_icon_name="book.fill"
              android_material_icon_name="menu-book"
              size={32}
              color="#FFFFFF"
            />
            <Text style={styles.quickActionText}>Bible</Text>
          </TouchableOpacity>
        </View>

        {weather && (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: cardBackground }]}
            onPress={() => router.push('/weather')}
          >
            <View style={styles.cardHeader}>
              <IconSymbol
                ios_icon_name="sun.max.fill"
                android_material_icon_name="wb-sunny"
                size={32}
                color="#007AFF"
              />
              <Text style={[styles.cardTitle, { color: textColor }]}>
                Weather
              </Text>
            </View>
            <Text style={[styles.weatherTemp, { color: textColor }]}>
              {Math.round(weather.temperature)}°
            </Text>
            <Text style={[styles.weatherCondition, { color: theme.dark ? '#98989D' : '#666' }]}>
              {weather.condition} in {weather.city}
            </Text>
          </TouchableOpacity>
        )}

        {dailyVerse && (
          <TouchableOpacity
            style={[styles.card, { backgroundColor: cardBackground }]}
            onPress={() => router.push('/bible')}
          >
            <View style={styles.cardHeader}>
              <IconSymbol
                ios_icon_name="book.fill"
                android_material_icon_name="menu-book"
                size={32}
                color="#5856D6"
              />
              <Text style={[styles.cardTitle, { color: textColor }]}>
                Daily Verse
              </Text>
            </View>
            <Text style={[styles.verseText, { color: textColor }]}>
              {dailyVerse.verse}
            </Text>
            <Text style={[styles.verseReference, { color: theme.dark ? '#98989D' : '#666' }]}>
              {dailyVerse.reference}
            </Text>
          </TouchableOpacity>
        )}

        {suggestions.length > 0 && (
          <View style={styles.suggestionsSection}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Suggestions for you
            </Text>
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.suggestionCard, { backgroundColor: cardBackground }]}
                onPress={() => handleSuggestionPress(suggestion)}
              >
                <Text style={[styles.suggestionText, { color: textColor }]}>
                  {suggestion.text}
                </Text>
                <IconSymbol
                  ios_icon_name="chevron.right"
                  android_material_icon_name="chevron-right"
                  size={20}
                  color={theme.dark ? '#98989D' : '#666'}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={[styles.loadingText, { color: theme.dark ? '#98989D' : '#666' }]}>
              Loading your personalized content...
            </Text>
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
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  quickActionButton: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  quickActionText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  weatherTemp: {
    fontSize: 48,
    fontWeight: '200',
    marginBottom: 4,
  },
  weatherCondition: {
    fontSize: 16,
  },
  verseText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
  },
  verseReference: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  suggestionsSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  suggestionText: {
    fontSize: 15,
    flex: 1,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
});
