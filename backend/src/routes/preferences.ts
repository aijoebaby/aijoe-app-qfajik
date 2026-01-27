import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import * as schema from '../db/schema.js';
import type { App } from '../index.js';

interface PreferencesBody {
  musicGenres?: string[];
  conversationStyle?: string;
  frequentTopics?: string[];
  lastLocation?: {
    latitude: number;
    longitude: number;
    city: string;
  };
}

interface LearnBody {
  topic: string;
  genre?: string;
}

interface PreferencesResponse {
  id: string;
  userId: string;
  musicGenres: string[] | null;
  conversationStyle: string | null;
  frequentTopics: string[] | null;
  lastLocation: any;
  updatedAt: Date;
}

export function registerPreferencesRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * GET /api/preferences
   * Get user preferences
   */
  app.fastify.get(
    '/api/preferences',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<PreferencesResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Fetching user preferences');

      try {
        let prefs = await app.db.query.userPreferences.findFirst({
          where: eq(schema.userPreferences.userId, userId),
        });

        // Create default preferences if they don't exist
        if (!prefs) {
          const created = await app.db
            .insert(schema.userPreferences)
            .values({
              userId,
              musicGenres: null,
              conversationStyle: 'friendly',
              frequentTopics: null,
              lastLocation: null,
            })
            .returning();

          prefs = created[0];
          app.logger.info({ userId }, 'Default user preferences created');
        }

        app.logger.info({ userId }, 'User preferences retrieved');

        return {
          id: prefs.id,
          userId: prefs.userId,
          musicGenres: prefs.musicGenres
            ? (JSON.parse(prefs.musicGenres as string) as string[])
            : null,
          conversationStyle: prefs.conversationStyle,
          frequentTopics: prefs.frequentTopics
            ? (JSON.parse(prefs.frequentTopics as string) as string[])
            : null,
          lastLocation: prefs.lastLocation
            ? JSON.parse(prefs.lastLocation as string)
            : null,
          updatedAt: prefs.updatedAt,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId },
          'Failed to fetch user preferences'
        );
        throw error;
      }
    }
  );

  /**
   * PUT /api/preferences
   * Update user preferences
   */
  app.fastify.put(
    '/api/preferences',
    async (
      request: FastifyRequest<{ Body: PreferencesBody }>,
      reply: FastifyReply
    ): Promise<PreferencesResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;
      const {
        musicGenres,
        conversationStyle,
        frequentTopics,
        lastLocation,
      } = request.body;

      app.logger.info(
        { userId, updateFields: Object.keys(request.body) },
        'Updating user preferences'
      );

      try {
        // Get existing preferences
        let prefs = await app.db.query.userPreferences.findFirst({
          where: eq(schema.userPreferences.userId, userId),
        });

        // Create if doesn't exist
        if (!prefs) {
          const created = await app.db
            .insert(schema.userPreferences)
            .values({ userId })
            .returning();
          prefs = created[0];
        }

        // Build update object
        const updateData: any = { updatedAt: new Date() };

        if (musicGenres !== undefined) {
          updateData.musicGenres = JSON.stringify(musicGenres);
        }
        if (conversationStyle !== undefined) {
          updateData.conversationStyle = conversationStyle;
        }
        if (frequentTopics !== undefined) {
          updateData.frequentTopics = JSON.stringify(frequentTopics);
        }
        if (lastLocation !== undefined) {
          updateData.lastLocation = JSON.stringify(lastLocation);
        }

        // Update preferences
        const updated = await app.db
          .update(schema.userPreferences)
          .set(updateData)
          .where(eq(schema.userPreferences.userId, userId))
          .returning();

        app.logger.info({ userId }, 'User preferences updated successfully');

        const result = updated[0];
        return {
          id: result.id,
          userId: result.userId,
          musicGenres: result.musicGenres
            ? (JSON.parse(result.musicGenres as string) as string[])
            : null,
          conversationStyle: result.conversationStyle,
          frequentTopics: result.frequentTopics
            ? (JSON.parse(result.frequentTopics as string) as string[])
            : null,
          lastLocation: result.lastLocation
            ? JSON.parse(result.lastLocation as string)
            : null,
          updatedAt: result.updatedAt,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId },
          'Failed to update user preferences'
        );
        throw error;
      }
    }
  );

  /**
   * POST /api/preferences/learn
   * Learn from user interaction
   */
  app.fastify.post(
    '/api/preferences/learn',
    async (
      request: FastifyRequest<{ Body: LearnBody }>,
      reply: FastifyReply
    ): Promise<{ success: boolean }> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;
      const { topic, genre } = request.body;

      app.logger.info(
        { userId, topic, genre },
        'Learning user interaction'
      );

      try {
        // Get existing preferences
        let prefs = await app.db.query.userPreferences.findFirst({
          where: eq(schema.userPreferences.userId, userId),
        });

        if (!prefs) {
          const created = await app.db
            .insert(schema.userPreferences)
            .values({ userId })
            .returning();
          prefs = created[0];
        }

        // Update frequent topics
        const currentTopics = prefs.frequentTopics
          ? (JSON.parse(prefs.frequentTopics as string) as string[])
          : [];

        if (topic && !currentTopics.includes(topic)) {
          currentTopics.push(topic);
        }

        // Update music genres
        let updateData: any = {
          frequentTopics: JSON.stringify(currentTopics),
          updatedAt: new Date(),
        };

        if (genre) {
          const currentGenres = prefs.musicGenres
            ? (JSON.parse(prefs.musicGenres as string) as string[])
            : [];

          if (!currentGenres.includes(genre)) {
            currentGenres.push(genre);
          }

          updateData.musicGenres = JSON.stringify(currentGenres);
        }

        // Save updated preferences
        await app.db
          .update(schema.userPreferences)
          .set(updateData)
          .where(eq(schema.userPreferences.userId, userId));

        app.logger.info(
          { userId, topic, genre },
          'User interaction learned successfully'
        );

        return { success: true };
      } catch (error) {
        app.logger.error(
          { err: error, userId, topic, genre },
          'Failed to learn user interaction'
        );
        throw error;
      }
    }
  );
}
