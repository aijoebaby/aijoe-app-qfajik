import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { gateway } from '@specific-dev/framework';
import { generateObject } from 'ai';
import { z } from 'zod';
import type { App } from '../index.js';

interface SuggestionsBody {
  time: string;
  weather?: object;
  userPreferences?: object;
}

interface Suggestion {
  type: string;
  text: string;
  action: string;
}

interface SuggestionsResponse {
  suggestions: Suggestion[];
}

// Zod schema for structured suggestion generation
const suggestionSchema = z.object({
  suggestions: z.array(
    z.object({
      type: z.string().describe('Category of the suggestion (activity, music, bible, etc.)'),
      text: z.string().describe('The suggestion text'),
      action: z.string().describe('Suggested action to take'),
    })
  ),
});

type SuggestionsObject = z.infer<typeof suggestionSchema>;

export function registerSuggestionsRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * POST /api/suggestions
   * Generate contextual suggestions based on time, weather, and preferences
   */
  app.fastify.post(
    '/api/suggestions',
    async (
      request: FastifyRequest<{ Body: SuggestionsBody }>,
      reply: FastifyReply
    ): Promise<SuggestionsResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { time, weather, userPreferences } = request.body;
      const userId = session.user.id;

      app.logger.info(
        {
          userId,
          time,
          hasWeather: !!weather,
          hasPreferences: !!userPreferences,
        },
        'Generating contextual suggestions'
      );

      try {
        // Build the prompt for suggestion generation
        const prompt = buildSuggestionsPrompt(time, weather, userPreferences);

        // Generate structured suggestions using GPT-5.2
        const { object } = await generateObject({
          model: gateway('openai/gpt-5.2'),
          schema: suggestionSchema,
          schemaName: 'Suggestions',
          schemaDescription: 'Contextual suggestions for the user based on time, weather, and preferences',
          prompt,
        });

        app.logger.info(
          { userId, suggestionCount: object.suggestions.length },
          'Contextual suggestions generated'
        );

        return {
          suggestions: object.suggestions,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId, time },
          'Failed to generate suggestions'
        );
        throw error;
      }
    }
  );
}

/**
 * Build a prompt for generating contextual suggestions
 */
function buildSuggestionsPrompt(
  time: string,
  weather?: object,
  userPreferences?: object
): string {
  let prompt = `You are AIJoe, a helpful AI assistant generating personalized suggestions for the user. `;

  prompt += `Current time context: ${time}. `;

  if (weather && typeof weather === 'object') {
    const w = weather as any;
    if (w.temperature !== undefined) {
      prompt += `Weather: ${w.temperature}°C, ${w.condition}. `;
    }
    if (w.humidity !== undefined) {
      prompt += `Humidity: ${w.humidity}%. `;
    }
  }

  if (userPreferences && typeof userPreferences === 'object') {
    const prefs = userPreferences as any;
    if (
      prefs.musicGenres &&
      Array.isArray(prefs.musicGenres) &&
      prefs.musicGenres.length > 0
    ) {
      prompt += `User likes: ${prefs.musicGenres.join(', ')}. `;
    }
    if (
      prefs.frequentTopics &&
      Array.isArray(prefs.frequentTopics) &&
      prefs.frequentTopics.length > 0
    ) {
      prompt += `User frequently discusses: ${prefs.frequentTopics.join(', ')}. `;
    }
  }

  prompt += `Generate 3-5 contextual, personalized suggestions for activities, music, reading, prayer, or other actions the user might enjoy right now. `;
  prompt += `Consider the time of day, weather conditions, and user preferences. Suggestions should be encouraging, relevant, and diverse. `;
  prompt += `For each suggestion, provide: type (category), text (description), and action (specific thing to do). All fields are required.`;

  return prompt;
}
