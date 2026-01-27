import { pgTable, text, timestamp, uuid, jsonb } from 'drizzle-orm/pg-core';

/**
 * Chat Messages Table
 * Stores user messages and AI responses with context
 */
export const chatMessages = pgTable('chat_messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  message: text('message').notNull(),
  response: text('response').notNull(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  context: jsonb('context'), // {weather, location, time}
});

/**
 * User Preferences Table
 * Stores user-specific preferences and learned behaviors
 */
export const userPreferences = pgTable('user_preferences', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().unique(),
  musicGenres: jsonb('music_genres'), // array of genres
  conversationStyle: text('conversation_style'), // casual, formal, friendly, etc.
  frequentTopics: jsonb('frequent_topics'), // array of topics
  lastLocation: jsonb('last_location'), // {latitude, longitude, city}
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

/**
 * Favorite Music Table
 * Tracks user's favorite music from YouTube
 */
export const favoriteMusic = pgTable('favorite_music', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  videoId: text('video_id').notNull(),
  title: text('title').notNull(),
  artist: text('artist'),
  thumbnail: text('thumbnail'),
  addedAt: timestamp('added_at').defaultNow().notNull(),
});

/**
 * Bible Verses Table
 * Preloaded with common Bible verses organized by topics
 */
export const bibleVerses = pgTable('bible_verses', {
  id: uuid('id').primaryKey().defaultRandom(),
  verse: text('verse').notNull(),
  reference: text('reference').notNull(), // e.g., "John 3:16"
  topic: text('topic'), // e.g., "love", "faith", "hope"
});
