
import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';

interface BibleVerse {
  verse: string;
  reference: string;
  topic?: string;
}

export default function BibleScreen() {
  console.log('BibleScreen: Component mounted');
  const theme = useTheme();
  const [dailyVerse, setDailyVerse] = useState<BibleVerse | null>(null);
  const [searchTopic, setSearchTopic] = useState('');
  const [searchResults, setSearchResults] = useState<BibleVerse[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => {
    console.log('BibleScreen: Loading daily verse');
    loadDailyVerse();
  }, []);

  const loadDailyVerse = async () => {
    console.log('BibleScreen: Fetching daily verse from backend');
    try {
      const { apiGet } = await import('@/utils/api');
      const verse = await apiGet<BibleVerse>('/api/bible/daily');
      setDailyVerse(verse);
      console.log('BibleScreen: Daily verse loaded');
    } catch (error) {
      console.error('BibleScreen: Error loading daily verse:', error);
    }
  };

  const searchVerses = async () => {
    console.log('BibleScreen: Searching verses by topic:', searchTopic);
    if (!searchTopic.trim()) {
      console.log('BibleScreen: Empty search topic');
      return;
    }

    setLoading(true);
    try {
      const { apiPost } = await import('@/utils/api');
      const results = await apiPost<BibleVerse[]>('/api/bible/search', {
        topic: searchTopic,
      });
      setSearchResults(results);
      console.log('BibleScreen: Search results received');
    } catch (error) {
      console.error('BibleScreen: Error searching verses:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRandomVerse = async () => {
    console.log('BibleScreen: Getting random verse');
    try {
      const { apiGet } = await import('@/utils/api');
      const verse = await apiGet<BibleVerse>('/api/bible/random');
      setDailyVerse(verse);
      console.log('BibleScreen: Random verse loaded');
    } catch (error) {
      console.error('BibleScreen: Error getting random verse:', error);
    }
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const borderColorValue = theme.dark ? '#38383A' : '#E5E5EA';

  const popularTopics = ['love', 'faith', 'hope', 'peace', 'strength', 'guidance', 'forgiveness', 'joy'];

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Bible Verses',
          headerBackTitle: 'Back',
          headerRight: () => (
            <TouchableOpacity onPress={getRandomVerse}>
              <IconSymbol
                ios_icon_name="shuffle"
                android_material_icon_name="shuffle"
                size={22}
                color={textColor}
              />
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView style={styles.content}>
        {/* Daily Verse */}
        {dailyVerse && !showSearch && (
          <View style={[styles.dailyVerseCard, { backgroundColor: cardBackground, borderColor: borderColorValue }]}>
            <View style={styles.cardHeader}>
              <IconSymbol
                ios_icon_name="star.fill"
                android_material_icon_name="star"
                size={24}
                color="#FFD700"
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
            {dailyVerse.topic && (
              <View style={[styles.topicBadge, { backgroundColor: theme.dark ? '#2C2C2E' : '#E5E5EA' }]}>
                <Text style={[styles.topicText, { color: textColor }]}>
                  {dailyVerse.topic}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Search Toggle */}
        <TouchableOpacity
          style={[styles.searchToggle, { backgroundColor: cardBackground }]}
          onPress={() => setShowSearch(!showSearch)}
        >
          <IconSymbol
            ios_icon_name="magnifyingglass"
            android_material_icon_name="search"
            size={20}
            color={textColor}
          />
          <Text style={[styles.searchToggleText, { color: textColor }]}>
            {showSearch ? 'Hide Search' : 'Search by Topic'}
          </Text>
        </TouchableOpacity>

        {/* Search Section */}
        {showSearch && (
          <View style={styles.searchSection}>
            <View style={[styles.searchContainer, { backgroundColor: cardBackground }]}>
              <TextInput
                style={[styles.searchInput, { color: textColor }]}
                placeholder="Enter topic (e.g., love, faith, hope)..."
                placeholderTextColor={theme.dark ? '#98989D' : '#666'}
                value={searchTopic}
                onChangeText={setSearchTopic}
                onSubmitEditing={searchVerses}
              />
              <TouchableOpacity onPress={searchVerses}>
                <IconSymbol
                  ios_icon_name="arrow.right.circle.fill"
                  android_material_icon_name="arrow-forward"
                  size={24}
                  color="#007AFF"
                />
              </TouchableOpacity>
            </View>

            {/* Popular Topics */}
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Popular Topics
            </Text>
            <View style={styles.topicsGrid}>
              {popularTopics.map((topic) => (
                <TouchableOpacity
                  key={topic}
                  style={[styles.topicChip, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
                  onPress={() => {
                    setSearchTopic(topic);
                    searchVerses();
                  }}
                >
                  <Text style={[styles.topicChipText, { color: textColor }]}>
                    {topic}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Search Results */}
            {loading ? (
              <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
            ) : (
              searchResults.map((result, index) => (
                <View
                  key={index}
                  style={[styles.verseCard, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
                >
                  <Text style={[styles.verseText, { color: textColor }]}>
                    {result.verse}
                  </Text>
                  <Text style={[styles.verseReference, { color: theme.dark ? '#98989D' : '#666' }]}>
                    - {result.reference}
                  </Text>
                </View>
              ))
            )}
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
    padding: 16,
  },
  dailyVerseCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 8,
  },
  verseText: {
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  verseReference: {
    fontSize: 15,
    textAlign: 'right',
    marginBottom: 8,
  },
  topicBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 8,
  },
  topicText: {
    fontSize: 13,
    fontWeight: '500',
  },
  searchToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchToggleText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  searchSection: {
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  topicChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  topicChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  loader: {
    marginTop: 20,
  },
  verseCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
});
