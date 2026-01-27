
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import Modal from '@/components/ui/Modal';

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
  console.log('HomeScreen: Component mounted');
  const theme = useTheme();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [dailyVerse, setDailyVerse] = useState<{ verse: string; reference: string } | null>(null);
  const [quickMessage, setQuickMessage] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: "",
    message: "",
    type: "info" as "info" | "success" | "error" | "confirm",
  });

  const showModal = (title: string, message: string, type: "info" | "success" | "error" | "confirm" = "info") => {
    setModalConfig({ title, message, type });
    setModalVisible(true);
  };

  useEffect(() => {
    console.log('HomeScreen: Initializing data fetch');
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    console.log('HomeScreen: Loading home data');
    setLoading(true);
    try {
      await Promise.all([
        fetchWeather(),
        fetchDailyVerse(),
        fetchSuggestions(),
      ]);
      console.log('HomeScreen: All data loaded successfully');
    } catch (error) {
      console.error('HomeScreen: Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeather = async () => {
    console.log('HomeScreen: Requesting location permission');
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('HomeScreen: Location permission denied');
        return;
      }

      console.log('HomeScreen: Getting current location');
      const location = await Location.getCurrentPositionAsync({});
      console.log('HomeScreen: Location obtained:', location.coords);

      const { apiPost } = await import('@/utils/api');
      const weatherData = await apiPost<WeatherData>('/api/weather', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setWeather(weatherData);
      console.log('HomeScreen: Weather data set');
    } catch (error: any) {
      console.error('HomeScreen: Error fetching weather:', error);
      showModal('Weather Error', error.message || 'Failed to fetch weather data', 'error');
    }
  };

  const fetchDailyVerse = async () => {
    console.log('HomeScreen: Fetching daily Bible verse');
    try {
      const { apiGet } = await import('@/utils/api');
      const verse = await apiGet<{ verse: string; reference: string; topic?: string }>('/api/bible/daily');
      setDailyVerse(verse);
      console.log('HomeScreen: Daily verse set');
    } catch (error) {
      console.error('HomeScreen: Error fetching daily verse:', error);
    }
  };

  const fetchSuggestions = async () => {
    console.log('HomeScreen: Fetching proactive suggestions');
    try {
      const currentTime = new Date().toISOString();
      const { apiPost } = await import('@/utils/api');
      const response = await apiPost<{ suggestions: Suggestion[] }>('/api/suggestions', {
        time: currentTime,
        weather: weather,
        userPreferences: null,
      });
      setSuggestions(response.suggestions);
      console.log('HomeScreen: Suggestions set');
    } catch (error) {
      console.error('HomeScreen: Error fetching suggestions:', error);
    }
  };

  const handleQuickChat = () => {
    console.log('HomeScreen: Quick chat initiated with message:', quickMessage);
    if (quickMessage.trim()) {
      router.push('/chat');
    }
  };

  const handleSuggestionPress = (action?: string) => {
    console.log('HomeScreen: Suggestion pressed with action:', action);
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
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: textColor }]}>
          Hello! I&apos;m AIJoe
        </Text>
        <Text style={[styles.subGreeting, { color: theme.dark ? '#98989D' : '#666' }]}>
          Your personal AI assistant
        </Text>
      </View>

      {/* Weather Widget */}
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

      {/* Daily Verse */}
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

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle, { color: textColor }]}>
          Quick Actions
        </Text>
        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
            onPress={() => {
              console.log('HomeScreen: Chat action pressed');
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
              console.log('HomeScreen: Music action pressed');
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
              console.log('HomeScreen: Bible action pressed');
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
              console.log('HomeScreen: Voice action pressed');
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

      {/* Suggestions */}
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

      <Modal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 48 : 20,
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
