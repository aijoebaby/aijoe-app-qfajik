import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq, sql } from 'drizzle-orm';
import * as schema from '../db/schema.js';
import type { App } from '../index.js';

interface BibleVerse {
  id: string;
  verse: string;
  reference: string;
  topic: string | null;
}

interface SearchBody {
  topic: string;
}

// Seed data - Bible verses organized by topics
const BIBLE_SEED_DATA = [
  // Love
  {
    verse:
      'Love is patient, love is kind. It does not envy, it does not boast, it is not proud.',
    reference: '1 Corinthians 13:4',
    topic: 'love',
  },
  {
    verse: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.",
    reference: 'John 3:16',
    topic: 'love',
  },
  {
    verse: 'Let no debt remain outstanding, except the continuing debt to love one another.',
    reference: 'Romans 13:8',
    topic: 'love',
  },
  // Faith
  {
    verse: 'Now faith is confidence in what we hope for and assurance about what we do not see.',
    reference: 'Hebrews 11:1',
    topic: 'faith',
  },
  {
    verse: 'For we live by faith, not by sight.',
    reference: '2 Corinthians 5:7',
    topic: 'faith',
  },
  {
    verse: 'Jesus replied, "You of little faith, why are you so afraid?"',
    reference: 'Matthew 8:26',
    topic: 'faith',
  },
  // Hope
  {
    verse: 'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.',
    reference: 'Romans 15:13',
    topic: 'hope',
  },
  {
    verse: 'So we fix our eyes not on what is seen, but on what is unseen, since what is seen is temporary, but what is unseen is eternal.',
    reference: '2 Corinthians 4:18',
    topic: 'hope',
  },
  // Strength
  {
    verse: 'I can do all this through him who gives me strength.',
    reference: 'Philippians 4:13',
    topic: 'strength',
  },
  {
    verse: 'The Lord is my strength and my defense; he has become my salvation.',
    reference: 'Psalm 118:14',
    topic: 'strength',
  },
  {
    verse: 'Be strong and courageous. Do not be afraid or terrified because of them, for the Lord your God goes with you.',
    reference: 'Deuteronomy 31:6',
    topic: 'strength',
  },
  // Peace
  {
    verse: 'Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds.',
    reference: 'Philippians 4:6-7',
    topic: 'peace',
  },
  {
    verse: 'Peace I leave with you; my peace I give you.',
    reference: 'John 14:27',
    topic: 'peace',
  },
  // Guidance
  {
    verse: 'Trust in the Lord with all your heart and lean not on your own understanding; in all your ways submit to him, and he will make your paths straight.',
    reference: 'Proverbs 3:5-6',
    topic: 'guidance',
  },
  {
    verse: 'Your word is a lamp to my feet and a light to my path.',
    reference: 'Psalm 119:105',
    topic: 'guidance',
  },
  // Comfort
  {
    verse: 'Come to me, all you who are weary and burdened, and I will give you rest.',
    reference: 'Matthew 11:28',
    topic: 'comfort',
  },
  {
    verse: 'The Lord is close to the brokenhearted and saves those who are crushed in spirit.',
    reference: 'Psalm 34:18',
    topic: 'comfort',
  },
];

export function registerBibleRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * Initialize Bible verses table on first request
   */
  async function initializeBibleVerses() {
    try {
      const count = await app.db
        .select({ count: sql`count(*)`.mapWith(Number) })
        .from(schema.bibleVerses);

      if (count[0].count === 0) {
        app.logger.info('Initializing Bible verses table');
        await app.db.insert(schema.bibleVerses).values(BIBLE_SEED_DATA);
        app.logger.info(
          { verseCount: BIBLE_SEED_DATA.length },
          'Bible verses seeded'
        );
      }
    } catch (error) {
      app.logger.warn(
        { err: error },
        'Failed to initialize Bible verses'
      );
    }
  }

  /**
   * GET /api/bible/daily
   * Get daily Bible verse
   */
  app.fastify.get(
    '/api/bible/daily',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<BibleVerse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      app.logger.info({}, 'Fetching daily Bible verse');

      try {
        await initializeBibleVerses();

        // Get a verse based on current date for consistency
        const today = new Date();
        const dayOfYear =
          Math.floor(
            (today.getTime() -
              new Date(today.getFullYear(), 0, 0).getTime()) /
              86400000
          ) % BIBLE_SEED_DATA.length;

        const dailyVerse = BIBLE_SEED_DATA[dayOfYear];

        const verse = await app.db.query.bibleVerses.findFirst({
          where: eq(schema.bibleVerses.reference, dailyVerse.reference),
        });

        if (verse) {
          app.logger.info(
            { reference: verse.reference },
            'Daily Bible verse retrieved'
          );
          return verse;
        }

        throw new Error('Daily verse not found');
      } catch (error) {
        app.logger.error({ err: error }, 'Failed to fetch daily Bible verse');
        throw error;
      }
    }
  );

  /**
   * POST /api/bible/search
   * Search Bible verses by topic
   */
  app.fastify.post(
    '/api/bible/search',
    async (
      request: FastifyRequest<{ Body: SearchBody }>,
      reply: FastifyReply
    ): Promise<BibleVerse[]> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { topic } = request.body;

      app.logger.info({ topic }, 'Searching Bible verses by topic');

      try {
        await initializeBibleVerses();

        const verses = await app.db.query.bibleVerses.findMany({
          where: eq(schema.bibleVerses.topic, topic),
        });

        app.logger.info(
          { topic, verseCount: verses.length },
          'Bible verses search completed'
        );

        return verses;
      } catch (error) {
        app.logger.error(
          { err: error, topic },
          'Failed to search Bible verses'
        );
        throw error;
      }
    }
  );

  /**
   * GET /api/bible/random
   * Get a random Bible verse
   */
  app.fastify.get(
    '/api/bible/random',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<BibleVerse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      app.logger.info({}, 'Fetching random Bible verse');

      try {
        await initializeBibleVerses();

        const verses = await app.db.select().from(schema.bibleVerses);

        if (verses.length === 0) {
          throw new Error('No verses available');
        }

        const randomVerse = verses[Math.floor(Math.random() * verses.length)];

        app.logger.info(
          { reference: randomVerse.reference },
          'Random Bible verse retrieved'
        );

        return randomVerse;
      } catch (error) {
        app.logger.error({ err: error }, 'Failed to fetch random Bible verse');
        throw error;
      }
    }
  );
}
