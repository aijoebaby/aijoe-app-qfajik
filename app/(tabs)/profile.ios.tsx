
import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';

interface UserPreferences {
  musicGenres: string[];
  conversationStyle: string;
  frequentTopics: string[];
}

export default function ProfileScreen() {
  console.log('ProfileScreen (iOS): Component mounted');
  const theme = useTheme();
  const [preferences, setPreferences] = useState<UserPreferences>({
    musicGenres: [],
    conversationStyle: 'friendly',
    frequentTopics: [],
  });
  const [newGenre, setNewGenre] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    console.log('ProfileScreen (iOS): Loading user preferences');
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    console.log('ProfileScreen (iOS): Fetching preferences from backend');
    try {
      // TODO: Backend Integration - GET /api/preferences → { musicGenres, conversationStyle, frequentTopics, lastLocation }
      const mockPreferences: UserPreferences = {
        musicGenres: ['Worship', 'Gospel'],
        conversationStyle: 'friendly',
        frequentTopics: ['Faith', 'Prayer'],
      };
      setPreferences(mockPreferences);
      console.log('ProfileScreen (iOS): Preferences loaded');
    } catch (error) {
      console.error('ProfileScreen (iOS): Error loading preferences:', error);
    }
  };

  const savePreferences = async () => {
    console.log('ProfileScreen (iOS): Saving preferences');
    try {
      // TODO: Backend Integration - PUT /api/preferences with { musicGenres?, conversationStyle?, frequentTopics? } → updated preferences
      console.log('ProfileScreen (iOS): Preferences saved');
    } catch (error) {
      console.error('ProfileScreen (iOS): Error saving preferences:', error);
    }
  };

  const addGenre = () => {
    console.log('ProfileScreen (iOS): Adding genre:', newGenre);
    if (newGenre.trim() && !preferences.musicGenres.includes(newGenre.trim())) {
      setPreferences((prev) => ({
        ...prev,
        musicGenres: [...prev.musicGenres, newGenre.trim()],
      }));
      setNewGenre('');
      savePreferences();
    }
  };

  const removeGenre = (genre: string) => {
    console.log('ProfileScreen (iOS): Removing genre:', genre);
    setPreferences((prev) => ({
      ...prev,
      musicGenres: prev.musicGenres.filter((g) => g !== genre),
    }));
    savePreferences();
  };

  const addTopic = () => {
    console.log('ProfileScreen (iOS): Adding topic:', newTopic);
    if (newTopic.trim() && !preferences.frequentTopics.includes(newTopic.trim())) {
      setPreferences((prev) => ({
        ...prev,
        frequentTopics: [...prev.frequentTopics, newTopic.trim()],
      }));
      setNewTopic('');
      savePreferences();
    }
  };

  const removeTopic = (topic: string) => {
    console.log('ProfileScreen (iOS): Removing topic:', topic);
    setPreferences((prev) => ({
      ...prev,
      frequentTopics: prev.frequentTopics.filter((t) => t !== topic),
    }));
    savePreferences();
  };

  const setConversationStyle = (style: string) => {
    console.log('ProfileScreen (iOS): Setting conversation style:', style);
    setPreferences((prev) => ({ ...prev, conversationStyle: style }));
    savePreferences();
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const borderColorValue = theme.dark ? '#38383A' : '#E5E5EA';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <IconSymbol
            ios_icon_name="person.circle.fill"
            android_material_icon_name="account-circle"
            size={80}
            color="#007AFF"
          />
          <Text style={[styles.title, { color: textColor }]}>
            Your Preferences
          </Text>
          <Text style={[styles.subtitle, { color: theme.dark ? '#98989D' : '#666' }]}>
            Personalize your AIJoe experience
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Conversation Style
          </Text>
          <View style={styles.styleButtons}>
            {['friendly', 'casual', 'formal', 'encouraging'].map((style) => (
              <TouchableOpacity
                key={style}
                style={[
                  styles.styleButton,
                  preferences.conversationStyle === style && styles.styleButtonActive,
                  {
                    backgroundColor: preferences.conversationStyle === style ? '#007AFF' : borderColorValue,
                  },
                ]}
                onPress={() => setConversationStyle(style)}
              >
                <Text
                  style={[
                    styles.styleButtonText,
                    { color: preferences.conversationStyle === style ? '#FFFFFF' : textColor },
                  ]}
                >
                  {style.charAt(0).toUpperCase() + style.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Favorite Music Genres
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { color: textColor, borderColor: borderColorValue }]}
              placeholder="Add a genre..."
              placeholderTextColor={theme.dark ? '#98989D' : '#666'}
              value={newGenre}
              onChangeText={setNewGenre}
              onSubmitEditing={addGenre}
            />
            <TouchableOpacity style={styles.addButton} onPress={addGenre}>
              <IconSymbol
                ios_icon_name="plus.circle.fill"
                android_material_icon_name="add-circle"
                size={32}
                color="#007AFF"
              />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsList}>
            {preferences.musicGenres.map((genre) => (
              <View key={genre} style={[styles.tag, { backgroundColor: borderColorValue }]}>
                <Text style={[styles.tagText, { color: textColor }]}>
                  {genre}
                </Text>
                <TouchableOpacity onPress={() => removeGenre(genre)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={20}
                    color={theme.dark ? '#98989D' : '#666'}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Frequent Topics
          </Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, { color: textColor, borderColor: borderColorValue }]}
              placeholder="Add a topic..."
              placeholderTextColor={theme.dark ? '#98989D' : '#666'}
              value={newTopic}
              onChangeText={setNewTopic}
              onSubmitEditing={addTopic}
            />
            <TouchableOpacity style={styles.addButton} onPress={addTopic}>
              <IconSymbol
                ios_icon_name="plus.circle.fill"
                android_material_icon_name="add-circle"
                size={32}
                color="#007AFF"
              />
            </TouchableOpacity>
          </View>
          <View style={styles.tagsList}>
            {preferences.frequentTopics.map((topic) => (
              <View key={topic} style={[styles.tag, { backgroundColor: borderColorValue }]}>
                <Text style={[styles.tagText, { color: textColor }]}>
                  {topic}
                </Text>
                <TouchableOpacity onPress={() => removeTopic(topic)}>
                  <IconSymbol
                    ios_icon_name="xmark.circle.fill"
                    android_material_icon_name="cancel"
                    size={20}
                    color={theme.dark ? '#98989D' : '#666'}
                  />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Settings
          </Text>
          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: textColor }]}>
              Notifications
            </Text>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#007AFF' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 15,
  },
  section: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  styleButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  styleButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  styleButtonActive: {
    // Active state handled by backgroundColor
  },
  styleButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginRight: 8,
  },
  addButton: {
    padding: 4,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  tagText: {
    fontSize: 14,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingLabel: {
    fontSize: 16,
  },
});
