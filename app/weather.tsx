
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  Platform,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import * as Location from 'expo-location';

interface WeatherData {
  temperature: number;
  condition: string;
  description: string;
  city: string;
  humidity?: number;
  windSpeed?: number;
  feelsLike?: number;
}

export default function WeatherScreen() {
  console.log('WeatherScreen: Component mounted');
  const theme = useTheme();
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    console.log('WeatherScreen: Initial load');
    loadWeather();
  }, []);

  const loadWeather = async () => {
    console.log('WeatherScreen: Loading weather data');
    setLoading(true);
    setError(null);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('WeatherScreen: Location permission denied');
        setError('Location permission is required to show weather');
        setLoading(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      console.log('WeatherScreen: Got location:', location.coords);

      const { authenticatedPost } = await import('@/utils/api');
      const weatherData = await authenticatedPost<WeatherData>('/api/weather', {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      setWeather(weatherData);
      console.log('WeatherScreen: Weather data loaded');
    } catch (err) {
      console.error('WeatherScreen: Error loading weather:', err);
      setError('Failed to load weather data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    console.log('WeatherScreen: Refreshing weather');
    setRefreshing(true);
    loadWeather();
  };

  const getWeatherIcon = (condition: string) => {
    const lowerCondition = condition.toLowerCase();
    if (lowerCondition.includes('sun') || lowerCondition.includes('clear')) {
      return 'wb-sunny';
    } else if (lowerCondition.includes('cloud')) {
      return 'cloud';
    } else if (lowerCondition.includes('rain')) {
      return 'water-drop';
    } else if (lowerCondition.includes('snow')) {
      return 'ac-unit';
    } else if (lowerCondition.includes('storm') || lowerCondition.includes('thunder')) {
      return 'flash-on';
    }
    return 'wb-cloudy';
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Weather',
          headerBackTitle: 'Back',
          headerRight: () => (
            <TouchableOpacity onPress={loadWeather}>
              <IconSymbol
                ios_icon_name="arrow.clockwise"
                android_material_icon_name="refresh"
                size={22}
                color={textColor}
              />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.centerContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Loading weather...
            </Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <IconSymbol
              ios_icon_name="exclamationmark.triangle"
              android_material_icon_name="warning"
              size={64}
              color="#FF9500"
            />
            <Text style={[styles.errorText, { color: textColor }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={[styles.retryButton, { backgroundColor: '#007AFF' }]}
              onPress={loadWeather}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : weather ? (
          <>
            <View style={[styles.mainCard, { backgroundColor: cardBackground }]}>
              <IconSymbol
                ios_icon_name="sun.max.fill"
                android_material_icon_name={getWeatherIcon(weather.condition)}
                size={100}
                color="#007AFF"
              />
              <Text style={[styles.temperature, { color: textColor }]}>
                {Math.round(weather.temperature)}°
              </Text>
              <Text style={[styles.condition, { color: textColor }]}>
                {weather.condition}
              </Text>
              <Text style={[styles.city, { color: theme.dark ? '#98989D' : '#666' }]}>
                {weather.city}
              </Text>
            </View>

            {weather.description && (
              <View style={[styles.card, { backgroundColor: cardBackground }]}>
                <Text style={[styles.cardTitle, { color: textColor }]}>
                  Description
                </Text>
                <Text style={[styles.cardText, { color: theme.dark ? '#98989D' : '#666' }]}>
                  {weather.description}
                </Text>
              </View>
            )}

            <View style={styles.detailsGrid}>
              {weather.feelsLike !== undefined && (
                <View style={[styles.detailCard, { backgroundColor: cardBackground }]}>
                  <IconSymbol
                    ios_icon_name="thermometer"
                    android_material_icon_name="thermostat"
                    size={32}
                    color="#007AFF"
                  />
                  <Text style={[styles.detailValue, { color: textColor }]}>
                    {Math.round(weather.feelsLike)}°
                  </Text>
                  <Text style={[styles.detailLabel, { color: theme.dark ? '#98989D' : '#666' }]}>
                    Feels Like
                  </Text>
                </View>
              )}

              {weather.humidity !== undefined && (
                <View style={[styles.detailCard, { backgroundColor: cardBackground }]}>
                  <IconSymbol
                    ios_icon_name="drop.fill"
                    android_material_icon_name="water-drop"
                    size={32}
                    color="#007AFF"
                  />
                  <Text style={[styles.detailValue, { color: textColor }]}>
                    {weather.humidity}%
                  </Text>
                  <Text style={[styles.detailLabel, { color: theme.dark ? '#98989D' : '#666' }]}>
                    Humidity
                  </Text>
                </View>
              )}

              {weather.windSpeed !== undefined && (
                <View style={[styles.detailCard, { backgroundColor: cardBackground }]}>
                  <IconSymbol
                    ios_icon_name="wind"
                    android_material_icon_name="air"
                    size={32}
                    color="#007AFF"
                  />
                  <Text style={[styles.detailValue, { color: textColor }]}>
                    {Math.round(weather.windSpeed)}
                  </Text>
                  <Text style={[styles.detailLabel, { color: theme.dark ? '#98989D' : '#666' }]}>
                    Wind (mph)
                  </Text>
                </View>
              )}
            </View>
          </>
        ) : null}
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
    paddingTop: Platform.OS === 'android' ? 48 : 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 20,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  mainCard: {
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 20,
  },
  temperature: {
    fontSize: 72,
    fontWeight: '200',
    marginTop: 16,
  },
  condition: {
    fontSize: 24,
    fontWeight: '500',
    marginTop: 8,
  },
  city: {
    fontSize: 16,
    marginTop: 8,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardText: {
    fontSize: 15,
    lineHeight: 22,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  detailCard: {
    width: '48%',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  detailValue: {
    fontSize: 28,
    fontWeight: '600',
    marginTop: 8,
  },
  detailLabel: {
    fontSize: 13,
    marginTop: 4,
  },
});
