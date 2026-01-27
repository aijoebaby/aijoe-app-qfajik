
import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  Image,
} from 'react-native';
import { useTheme } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { IconSymbol } from '@/components/IconSymbol';
import YoutubePlayer from 'react-native-youtube-iframe';

interface MusicTrack {
  videoId: string;
  title: string;
  artist?: string;
  thumbnail: string;
  duration?: string;
}

interface Favorite extends MusicTrack {
  id: string;
  addedAt: string;
}

export default function MusicScreen() {
  console.log('MusicScreen: Component mounted');
  const theme = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<MusicTrack[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [currentTrack, setCurrentTrack] = useState<MusicTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const playerRef = useRef(null);

  useEffect(() => {
    console.log('MusicScreen: Loading favorites');
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    console.log('MusicScreen: Fetching favorites from backend');
    try {
      const { authenticatedGet } = await import('@/utils/api');
      const favs = await authenticatedGet<Favorite[]>('/api/music/favorites');
      setFavorites(favs);
      console.log('MusicScreen: Favorites loaded');
    } catch (error) {
      console.error('MusicScreen: Error loading favorites:', error);
    }
  };

  const searchMusic = async () => {
    console.log('MusicScreen: Searching for music:', searchQuery);
    if (!searchQuery.trim()) {
      console.log('MusicScreen: Empty search query');
      return;
    }

    setLoading(true);
    try {
      const { authenticatedPost } = await import('@/utils/api');
      const results = await authenticatedPost<MusicTrack[]>('/api/music/search', {
        query: searchQuery,
      });
      setSearchResults(results);
      console.log('MusicScreen: Search results received');
    } catch (error) {
      console.error('MusicScreen: Error searching music:', error);
    } finally {
      setLoading(false);
    }
  };

  const playTrack = (track: MusicTrack) => {
    console.log('MusicScreen: Playing track:', track.title);
    setCurrentTrack(track);
    setIsPlaying(true);
  };

  const togglePlayPause = () => {
    console.log('MusicScreen: Toggle play/pause');
    setIsPlaying(!isPlaying);
  };

  const addToFavorites = async (track: MusicTrack) => {
    console.log('MusicScreen: Adding to favorites:', track.title);
    try {
      const { authenticatedPost } = await import('@/utils/api');
      const newFavorite = await authenticatedPost<Favorite>('/api/music/favorites', {
        videoId: track.videoId,
        title: track.title,
        artist: track.artist,
        thumbnail: track.thumbnail,
      });
      setFavorites((prev) => [...prev, newFavorite]);
      console.log('MusicScreen: Added to favorites');
    } catch (error) {
      console.error('MusicScreen: Error adding to favorites:', error);
    }
  };

  const removeFromFavorites = async (favoriteId: string) => {
    console.log('MusicScreen: Removing from favorites:', favoriteId);
    try {
      const { authenticatedDelete } = await import('@/utils/api');
      await authenticatedDelete(`/api/music/favorites/${favoriteId}`);
      setFavorites((prev) => prev.filter((fav) => fav.id !== favoriteId));
      console.log('MusicScreen: Removed from favorites');
    } catch (error) {
      console.error('MusicScreen: Error removing from favorites:', error);
    }
  };

  const backgroundColor = theme.colors.background;
  const textColor = theme.colors.text;
  const cardBackground = theme.dark ? '#1C1C1E' : '#F2F2F7';
  const borderColorValue = theme.dark ? '#38383A' : '#E5E5EA';

  return (
    <View style={[styles.container, { backgroundColor }]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Music Player',
          headerBackTitle: 'Back',
        }}
      />

      <ScrollView style={styles.content}>
        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: cardBackground }]}>
          <IconSymbol
            ios_icon_name="magnifyingglass"
            android_material_icon_name="search"
            size={20}
            color={theme.dark ? '#98989D' : '#666'}
          />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search for music..."
            placeholderTextColor={theme.dark ? '#98989D' : '#666'}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={searchMusic}
          />
          <TouchableOpacity onPress={searchMusic}>
            <IconSymbol
              ios_icon_name="arrow.right.circle.fill"
              android_material_icon_name="arrow-forward"
              size={24}
              color="#007AFF"
            />
          </TouchableOpacity>
        </View>

        {/* Toggle Favorites/Search */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              !showFavorites && styles.toggleButtonActive,
              { backgroundColor: !showFavorites ? '#007AFF' : cardBackground },
            ]}
            onPress={() => setShowFavorites(false)}
          >
            <Text style={[styles.toggleText, { color: !showFavorites ? '#FFFFFF' : textColor }]}>
              Search
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              showFavorites && styles.toggleButtonActive,
              { backgroundColor: showFavorites ? '#007AFF' : cardBackground },
            ]}
            onPress={() => setShowFavorites(true)}
          >
            <Text style={[styles.toggleText, { color: showFavorites ? '#FFFFFF' : textColor }]}>
              Favorites
            </Text>
          </TouchableOpacity>
        </View>

        {/* Results/Favorites List */}
        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
        ) : (
          <View style={styles.tracksList}>
            {(showFavorites ? favorites : searchResults).map((track, index) => {
              const isFavorite = favorites.some((fav) => fav.videoId === track.videoId);
              return (
                <View
                  key={index}
                  style={[styles.trackCard, { backgroundColor: cardBackground, borderColor: borderColorValue }]}
                >
                  <Image source={{ uri: track.thumbnail }} style={styles.thumbnail} />
                  <View style={styles.trackInfo}>
                    <Text style={[styles.trackTitle, { color: textColor }]} numberOfLines={2}>
                      {track.title}
                    </Text>
                    {track.artist && (
                      <Text style={[styles.trackArtist, { color: theme.dark ? '#98989D' : '#666' }]}>
                        {track.artist}
                      </Text>
                    )}
                  </View>
                  <View style={styles.trackActions}>
                    <TouchableOpacity onPress={() => playTrack(track)} style={styles.actionButton}>
                      <IconSymbol
                        ios_icon_name="play.circle.fill"
                        android_material_icon_name="play-arrow"
                        size={32}
                        color="#007AFF"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        isFavorite
                          ? removeFromFavorites((track as Favorite).id)
                          : addToFavorites(track)
                      }
                      style={styles.actionButton}
                    >
                      <IconSymbol
                        ios_icon_name={isFavorite ? 'heart.fill' : 'heart'}
                        android_material_icon_name={isFavorite ? 'favorite' : 'favorite-border'}
                        size={28}
                        color={isFavorite ? '#FF2D55' : textColor}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>

      {/* Now Playing Bar */}
      {currentTrack && (
        <View style={[styles.nowPlaying, { backgroundColor: cardBackground, borderColor: borderColorValue }]}>
          <View style={styles.nowPlayingInfo}>
            <Image source={{ uri: currentTrack.thumbnail }} style={styles.nowPlayingThumbnail} />
            <View style={styles.nowPlayingText}>
              <Text style={[styles.nowPlayingTitle, { color: textColor }]} numberOfLines={1}>
                {currentTrack.title}
              </Text>
              {currentTrack.artist && (
                <Text style={[styles.nowPlayingArtist, { color: theme.dark ? '#98989D' : '#666' }]} numberOfLines={1}>
                  {currentTrack.artist}
                </Text>
              )}
            </View>
          </View>
          <TouchableOpacity onPress={togglePlayPause} style={styles.playPauseButton}>
            <IconSymbol
              ios_icon_name={isPlaying ? 'pause.circle.fill' : 'play.circle.fill'}
              android_material_icon_name={isPlaying ? 'pause' : 'play-arrow'}
              size={40}
              color="#007AFF"
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Hidden YouTube Player */}
      {currentTrack && (
        <View style={styles.hiddenPlayer}>
          <YoutubePlayer
            ref={playerRef}
            height={0}
            play={isPlaying}
            videoId={currentTrack.videoId}
            onChangeState={(state) => {
              console.log('MusicScreen: Player state changed:', state);
            }}
          />
        </View>
      )}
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: 16,
    padding: 12,
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    marginRight: 8,
  },
  toggleContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 16,
    gap: 8,
  },
  toggleButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleButtonActive: {
    // Active state handled by backgroundColor
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
  },
  loader: {
    marginTop: 40,
  },
  tracksList: {
    paddingHorizontal: 16,
  },
  trackCard: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  trackInfo: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  trackArtist: {
    fontSize: 13,
  },
  trackActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    marginLeft: 8,
  },
  nowPlaying: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderTopWidth: 1,
  },
  nowPlayingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  nowPlayingThumbnail: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  nowPlayingText: {
    flex: 1,
    marginLeft: 12,
  },
  nowPlayingTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  nowPlayingArtist: {
    fontSize: 12,
  },
  playPauseButton: {
    marginLeft: 12,
  },
  hiddenPlayer: {
    height: 0,
    overflow: 'hidden',
  },
});
