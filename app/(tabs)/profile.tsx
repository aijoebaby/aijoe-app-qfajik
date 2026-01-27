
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
  Platform,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { IconSymbol } from '@/components/IconSymbol';
import { useAuth } from '@/contexts/AuthContext';

interface UserPreferences {
  musicGenres: string[];
  conversationStyle: string;
  frequentTopics: string[];
}

export default function ProfileScreen() {
  console.log('ProfileScreen: Component mounted');
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [preferences, setPreferences] = useState<UserPreferences>({
    musicGenres: [],
    conversationStyle: 'friendly',
    frequentTopics: [],
  });
  const [newGenre, setNewGenre] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const handleLogout = async () => {
    console.log('ProfileScreen: Logging out');
    try {
      await signOut();
    } catch (error) {
      console.error('ProfileScreen: Error logging out:', error);
    }
  };

  useEffect(() => {
    console.log('ProfileScreen: Loading user preferences');
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    console.log('ProfileScreen: Fetching preferences from backend');
    try {
      const { authenticatedGet } = await import('@/utils/api');
      const prefs = await authenticatedGet<any>('/api/preferences');
      
      // Handle null values from backend by converting to empty arrays
      const safePrefs: UserPreferences = {
        musicGenres: Array.isArray(prefs.musicGenres) ? prefs.musicGenres : [],
        conversationStyle: prefs.conversationStyle || 'friendly',
        frequentTopics: Array.isArray(prefs.frequentTopics) ? prefs.frequentTopics : [],
      };
      
      setPreferences(safePrefs);
      console.log('ProfileScreen: Preferences loaded', safePrefs);
    } catch (error) {
      console.error('ProfileScreen: Error loading preferences:', error);
      // Set default preferences if loading fails
      setPreferences({
        musicGenres: [],
        conversationStyle: 'friendly',
        frequentTopics: [],
      });
    }
  };

  const savePreferences = async () => {
    console.log('ProfileScreen: Saving preferences');
    try {
      const { authenticatedPut } = await import('@/utils/api');
      await authenticatedPut('/api/preferences', {
        musicGenres: preferences.musicGenres,
        conversationStyle: preferences.conversationStyle,
        frequentTopics: preferences.frequentTopics,
      });
      console.log('ProfileScreen: Preferences saved');
    } catch (error) {
      console.error('ProfileScreen: Error saving preferences:', error);
    }
  };

  const addGenre = () => {
    console.log('ProfileScreen: Adding genre:', newGenre);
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
    console.log('ProfileScreen: Removing genre:', genre);
    setPreferences((prev) => ({
      ...prev,
      musicGenres: prev.musicGenres.filter((g) => g !== genre),
    }));
    savePreferences();
  };

  const addTopic = () => {
    console.log('ProfileScreen: Adding topic:', newTopic);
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
    console.log('ProfileScreen: Removing topic:', topic);
    setPreferences((prev) => ({
      ...prev,
      frequentTopics: prev.frequentTopics.filter((t) => t !== topic),
    }));
    savePreferences();
  };

  const setConversationStyle = (style: string) => {
    console.log('ProfileScreen: Setting conversation style:', style);
    setPreferences((prev) => ({ ...prev, conversationStyle: style }));
    savePreferences();
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const borderColorValue = theme.dark ? '#38383A' : '#E5E5EA';

  // Safe arrays for rendering
  const musicGenresArray = Array.isArray(preferences.musicGenres) ? preferences.musicGenres : [];
  const frequentTopicsArray = Array.isArray(preferences.frequentTopics) ? preferences.frequentTopics : [];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, Platform.OS === 'android' && styles.androidPadding]}
      >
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

        {/* Conversation Style */}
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

        {/* Music Genres */}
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
            {musicGenresArray.map((genre, index) => (
              <View key={index} style={[styles.tag, { backgroundColor: borderColorValue }]}>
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

        {/* Frequent Topics */}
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
            {frequentTopicsArray.map((topic, index) => (
              <View key={index} style={[styles.tag, { backgroundColor: borderColorValue }]}>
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

        {/* Settings */}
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

        {/* Account Info */}
        <View style={[styles.section, { backgroundColor: cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Account
          </Text>
          {user?.email && (
            <Text style={[styles.settingLabel, { color: theme.dark ? '#98989D' : '#666', marginBottom: 16 }]}>
              {user.email}
            </Text>
          )}
          <TouchableOpacity
            style={[styles.logoutButton, { backgroundColor: '#FF3B30' }]}
            onPress={handleLogout}
          >
            <IconSymbol
              android_material_icon_name="logout"
              size={20}
              color="#FFFFFF"
            />
            <Text style={styles.logoutButtonText}>
              Sign Out
            </Text>
          </TouchableOpacity>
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
  androidPadding: {
    paddingTop: 48,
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
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
