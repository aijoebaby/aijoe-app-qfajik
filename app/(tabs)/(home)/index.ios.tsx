
import React, { useState, useEffect } from 'react';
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
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';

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
  const theme = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [dailyVerse, setDailyVerse] = useState<{ verse: string; reference: string } | null>(null);

  useEffect(() => {
    console.log('HomeScreen (iOS): Initializing data fetch');
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    console.log('HomeScreen (iOS): Loading home data');
    setLoading(true);
    try {
      await Promise.all([
        fetchWeather(),
        fetchDailyVerse(),
        fetchSuggestions(),
      ]);
      console.log('HomeScreen (iOS): All data loaded successfully');
    } catch (error) {
      console.error('HomeScreen (iOS): Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async () => {
    console.log('HomeScreen (iOS): Requesting location permission');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('HomeScreen (iOS): Location permission denied');
        return;
      }

      console.log('HomeScreen (iOS): Getting current location');
      const location = await Location.getCurrentPositionAsync({});
      console.log('HomeScreen (iOS): Location obtained:', location.coords);

      // TODO: Backend Integration - POST /api/weather with { latitude, longitude } → { temperature, condition, description, humidity, windSpeed, city }
      const mockWeather: WeatherData = {
        temperature: 72,
        condition: 'Sunny',
        description: 'Clear skies',
        city: 'Your City',
      };
      setWeather(mockWeather);
      console.log('HomeScreen (iOS): Weather data set');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching weather:', error);
    }
  };

  const fetchDailyVerse = async () => {
    console.log('HomeScreen (iOS): Fetching daily Bible verse');
    try {
      // TODO: Backend Integration - GET /api/bible/daily → { verse, reference, topic }
      const mockVerse = {
        verse: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.',
        reference: 'John 3:16',
      };
      setDailyVerse(mockVerse);
      console.log('HomeScreen (iOS): Daily verse set');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching daily verse:', error);
    }
  };

  const fetchSuggestions = async () => {
    console.log('HomeScreen (iOS): Fetching proactive suggestions');
    try {
      const currentTime = new Date().toISOString();
      // TODO: Backend Integration - POST /api/suggestions with { time, weather?, userPreferences? } → { suggestions: [{ type, text, action? }] }
      const mockSuggestions: Suggestion[] = [
        { type: 'music', text: 'Listen to your favorite worship songs', action: 'music' },
        { type: 'chat', text: 'Ask me anything about your day', action: 'chat' },
        { type: 'bible', text: 'Explore verses about peace', action: 'bible' },
      ];
      setSuggestions(mockSuggestions);
      console.log('HomeScreen (iOS): Suggestions set');
    } catch (error) {
      console.error('HomeScreen (iOS): Error fetching suggestions:', error);
    }
  };

  const handleSuggestionPress = (action?: string) => {
    console.log('HomeScreen (iOS): Suggestion pressed with action:', action);
    if (action === 'music') {
      router.push('/music');
    } else if (action === 'chat') {
      router.push('/chat');
    } else if (action === 'bible') {
      router.push('/bible');
    }
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const borderColorValue = theme.dark ? '#38383A' : '#E5E5EA';

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: textColor }]}>
          Hello! I&apos;m AIJoe
        </Text>
        <Text style={[styles.subGreeting, { color: theme.dark ? '#98989D' : '#666' }]}>
          Your personal AI assistant
        </Text>
      </View>

      {weather && (
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: borderColorValue }]}>
          <View style={styles.cardHeader}>
            <IconSymbol
              ios_icon_name="cloud.sun.fill"
              android_material_icon_name="wb-sunny"
              size={24}
              color={textColor}
            />
            <Text style={[styles.cardTitle, { color: textColor }]}>
              Weather
            </Text>
          </View>
          <View style={styles.weatherContent}>
            <Text style={[styles.temperature, { color: textColor }]}>
              {weather.temperature}°F
            </Text>
            <Text style={[styles.weatherCondition, { color: textColor }]}>
              {weather.condition}
            </Text>
            <Text style={[styles.weatherCity, { color: theme.dark ? '#98989D' : '#666' }]}>
              {weather.city}
            </Text>
          </View>
        </View>
      )}

      {dailyVerse && (
        <View style={[styles.card, { backgroundColor: cardBackground, borderColor: borderColorValue }]}>
          <View style={styles.cardHeader}>
            <IconSymbol
              ios_icon_name="book.fill"
              android_material_icon_name="menu-book"
              size={24}
              color={textColor}
            />
            <Text style={[styles.cardTitle, { color: textColor }]}>
              Daily Verse
            </Text>
          </View>
          <Text style={[styles.verseText, { color: textColor }]}>
            {dailyVerse.verse}
          </Text>
          <Text style={[styles.verseReference, { color: theme.dark ? '#98989D' : '#666' }]}>
            - {dailyVerse.reference}
          </Text>
        </View>
      )}

      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>
          Quick Actions
        </Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
            onPress={() => {
              console.log('HomeScreen (iOS): Chat action pressed');
              router.push('/chat');
            }}
          >
            <IconSymbol
              ios_icon_name="message.fill"
              android_material_icon_name="chat"
              size={32}
              color="#007AFF"
            />
            <Text style={[styles.actionLabel, { color: textColor }]}>
              Chat
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
            onPress={() => {
              console.log('HomeScreen (iOS): Music action pressed');
              router.push('/music');
            }}
          >
            <IconSymbol
              ios_icon_name="music.note"
              android_material_icon_name="music-note"
              size={32}
              color="#FF2D55"
            />
            <Text style={[styles.actionLabel, { color: textColor }]}>
              Music
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
            onPress={() => {
              console.log('HomeScreen (iOS): Bible action pressed');
              router.push('/bible');
            }}
          >
            <IconSymbol
              ios_icon_name="book.fill"
              android_material_icon_name="menu-book"
              size={32}
              color="#34C759"
            />
            <Text style={[styles.actionLabel, { color: textColor }]}>
              Bible
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
            onPress={() => {
              console.log('HomeScreen (iOS): Voice action pressed');
              router.push('/voice');
            }}
          >
            <IconSymbol
              ios_icon_name="mic.fill"
              android_material_icon_name="mic"
              size={32}
              color="#FF9500"
            />
            <Text style={[styles.actionLabel, { color: textColor }]}>
              Voice
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {suggestions.length > 0 && (
        <View style={styles.suggestionsSection}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Suggestions for You
          </Text>
          {suggestions.map((suggestion, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.suggestionCard, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
              onPress={() => handleSuggestionPress(suggestion.action)}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subGreeting: {
    fontSize: 16,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  weatherContent: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  weatherCondition: {
    fontSize: 20,
    marginTop: 4,
  },
  weatherCity: {
    fontSize: 14,
    marginTop: 4,
  },
  verseText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  verseReference: {
    fontSize: 14,
    textAlign: 'right',
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 12,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 1,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
  suggestionsSection: {
    marginBottom: 24,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  suggestionText: {
    fontSize: 15,
    flex: 1,
  },
});
