import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import axios from 'axios';
import * as schema from '../db/schema.js';
import type { App } from '../index.js';

interface MusicSearchBody {
  query: string;
}

interface SearchResult {
  videoId: string;
  title: string;
  artist?: string;
  thumbnail?: string;
  duration?: string;
}

interface FavoriteMusicBody {
  videoId: string;
  title: string;
  artist?: string;
  thumbnail?: string;
}

interface FavoriteMusicResponse {
  id: string;
  userId: string;
  videoId: string;
  title: string;
  artist: string | null;
  thumbnail: string | null;
  addedAt: Date;
}

interface DeleteResponse {
  success: boolean;
}

export function registerMusicRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * POST /api/music/search
   * Search YouTube for music
   */
  app.fastify.post(
    '/api/music/search',
    async (
      request: FastifyRequest<{ Body: MusicSearchBody }>,
      reply: FastifyReply
    ): Promise<SearchResult[]> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { query } = request.body;
      const userId = session.user.id;

      app.logger.info({ userId, query }, 'Searching for music');

      try {
        const apiKey = process.env.YOUTUBE_API_KEY;
        if (!apiKey) {
          app.logger.warn('YouTube API key not configured');
          return [];
        }

        const response = await axios.get(
          'https://www.googleapis.com/youtube/v3/search',
          {
            params: {
              part: 'snippet',
              q: query,
              type: 'video',
              maxResults: 10,
              key: apiKey,
            },
          }
        );

        const results: SearchResult[] = response.data.items.map((item: any) => ({
          videoId: item.id.videoId,
          title: item.snippet.title,
          artist: item.snippet.channelTitle,
          thumbnail: item.snippet.thumbnails.default.url,
        }));

        app.logger.info(
          { userId, query, resultCount: results.length },
          'Music search completed'
        );

        return results;
      } catch (error) {
        app.logger.error(
          { err: error, userId, query },
          'Failed to search for music'
        );
        throw error;
      }
    }
  );

  /**
   * GET /api/music/favorites
   * Get user's favorite music
   */
  app.fastify.get(
    '/api/music/favorites',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<FavoriteMusicResponse[]> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Fetching favorite music');

      try {
        const favorites = await app.db.query.favoriteMusic.findMany({
          where: eq(schema.favoriteMusic.userId, userId),
          orderBy: (music, { desc }) => [desc(music.addedAt)],
        });

        app.logger.info(
          { userId, count: favorites.length },
          'Favorite music retrieved'
        );

        return favorites;
      } catch (error) {
        app.logger.error(
          { err: error, userId },
          'Failed to fetch favorite music'
        );
        throw error;
      }
    }
  );

  /**
   * POST /api/music/favorites
   * Add a song to favorites
   */
  app.fastify.post(
    '/api/music/favorites',
    async (
      request: FastifyRequest<{ Body: FavoriteMusicBody }>,
      reply: FastifyReply
    ): Promise<FavoriteMusicResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { videoId, title, artist, thumbnail } = request.body;
      const userId = session.user.id;

      app.logger.info(
        { userId, videoId, title },
        'Adding song to favorites'
      );

      try {
        const created = await app.db
          .insert(schema.favoriteMusic)
          .values({
            userId,
            videoId,
            title,
            artist: artist || null,
            thumbnail: thumbnail || null,
          })
          .returning();

        const result = created[0];

        app.logger.info(
          { userId, favId: result.id, videoId },
          'Song added to favorites'
        );

        return result;
      } catch (error) {
        app.logger.error(
          { err: error, userId, videoId, title },
          'Failed to add song to favorites'
        );
        throw error;
      }
    }
  );

  /**
   * DELETE /api/music/favorites/:id
   * Remove a song from favorites
   */
  app.fastify.delete(
    '/api/music/favorites/:id',
    async (
      request: FastifyRequest<{ Params: { id: string } }>,
      reply: FastifyReply
    ): Promise<DeleteResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { id } = request.params;
      const userId = session.user.id;

      app.logger.info({ userId, favId: id }, 'Removing song from favorites');

      try {
        // Verify ownership
        const favorite = await app.db.query.favoriteMusic.findFirst({
          where: eq(schema.favoriteMusic.id, id),
        });

        if (!favorite || favorite.userId !== userId) {
          app.logger.warn(
            { userId, favId: id },
            'Unauthorized attempt to delete favorite'
          );
          return reply.status(403).send({ error: 'Unauthorized' });
        }

        // Delete the favorite
        await app.db.delete(schema.favoriteMusic).where(eq(schema.favoriteMusic.id, id));

        app.logger.info(
          { userId, favId: id },
          'Song removed from favorites'
        );

        return { success: true };
      } catch (error) {
        app.logger.error(
          { err: error, userId, favId: id },
          'Failed to remove song from favorites'
        );
        throw error;
      }
    }
  );
}
