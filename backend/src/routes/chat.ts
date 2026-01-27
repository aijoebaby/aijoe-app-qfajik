import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { eq } from 'drizzle-orm';
import { gateway } from '@specific-dev/framework';
import { generateText, type ModelMessage } from 'ai';
import * as schema from '../db/schema.js';
import type { App } from '../index.js';

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatBody {
  message: string;
  conversationHistory: ChatMessage[];
  context?: {
    weather?: object;
    location?: object;
    time?: string;
  };
}

interface ChatDeleteResponse {
  success: boolean;
}

export function registerChatRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * POST /api/chat
   * Send a message to the AI assistant with full context
   */
  app.fastify.post(
    '/api/chat',
    async (
      request: FastifyRequest<{ Body: ChatBody }>,
      reply: FastifyReply
    ): Promise<{ response: string; suggestedActions?: string[] }> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { message, conversationHistory, context } = request.body;
      const userId = session.user.id;

      app.logger.info(
        { userId, messageLength: message.length, hasContext: !!context },
        'Processing chat message'
      );

      try {
        // Get user preferences for context
        const userPrefs = await app.db.query.userPreferences.findFirst({
          where: eq(schema.userPreferences.userId, userId),
        });

        // Build system prompt with user context
        const systemPrompt = buildSystemPrompt(userPrefs, context);

        // Convert conversation history to AI SDK format
        const messages: ModelMessage[] = [
          ...conversationHistory,
          { role: 'user', content: message },
        ];

        // Generate response using GPT-5.2
        const { text, usage } = await generateText({
          model: gateway('openai/gpt-5.2'),
          system: systemPrompt,
          messages,
        });

        // Save to database
        const chatRecord = await app.db
          .insert(schema.chatMessages)
          .values({
            userId,
            message,
            response: text,
            context: context ? JSON.stringify(context) : null,
          })
          .returning();

        app.logger.info(
          {
            userId,
            chatId: chatRecord[0].id,
            tokensUsed: usage?.totalTokens,
          },
          'Chat message processed and saved'
        );

        // Generate suggested actions based on context
        const suggestedActions = await generateSuggestedActions(
          text,
          context
        );

        return {
          response: text,
          suggestedActions,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId, messageLength: message.length },
          'Failed to process chat message'
        );
        throw error;
      }
    }
  );

  /**
   * GET /api/chat/history
   * Get user's chat history
   */
  app.fastify.get(
    '/api/chat/history',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<
      Array<{
        id: string;
        message: string;
        response: string;
        timestamp: Date;
        context: any;
      }>
    > => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Fetching chat history');

      try {
        const history = await app.db.query.chatMessages.findMany({
          where: eq(schema.chatMessages.userId, userId),
          orderBy: (messages, { desc }) => [desc(messages.timestamp)],
        });

        app.logger.info(
          { userId, messageCount: history.length },
          'Chat history retrieved'
        );

        return history.map((msg) => ({
          id: msg.id,
          message: msg.message,
          response: msg.response,
          timestamp: msg.timestamp,
          context: msg.context ? JSON.parse(msg.context as string) : null,
        }));
      } catch (error) {
        app.logger.error({ err: error, userId }, 'Failed to fetch chat history');
        throw error;
      }
    }
  );

  /**
   * DELETE /api/chat/history
   * Clear user's chat history
   */
  app.fastify.delete(
    '/api/chat/history',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<ChatDeleteResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Clearing chat history');

      try {
        await app.db
          .delete(schema.chatMessages)
          .where(eq(schema.chatMessages.userId, userId));

        app.logger.info({ userId }, 'Chat history cleared successfully');

        return { success: true };
      } catch (error) {
        app.logger.error({ err: error, userId }, 'Failed to clear chat history');
        throw error;
      }
    }
  );
}

/**
 * Build system prompt with user preferences and context
 */
function buildSystemPrompt(
  userPrefs: any,
  context?: { weather?: object; location?: object; time?: string }
): string {
  let prompt = 'You are AIJoe, a helpful and empathetic AI assistant. ';

  if (userPrefs) {
    const style = userPrefs.conversationStyle || 'friendly';
    prompt += `Communicate in a ${style} manner. `;

    if (userPrefs.frequentTopics && Array.isArray(userPrefs.frequentTopics)) {
      prompt += `The user frequently discusses: ${userPrefs.frequentTopics.join(', ')}. `;
    }
  }

  if (context) {
    if (context.weather) {
      prompt += `Current weather context: ${JSON.stringify(context.weather)}. `;
    }
    if (context.location) {
      prompt += `User location: ${JSON.stringify(context.location)}. `;
    }
    if (context.time) {
      prompt += `Current time: ${context.time}. `;
    }
  }

  prompt += 'Provide thoughtful, personalized responses. Be encouraging and supportive.';

  return prompt;
}

/**
 * Generate suggested actions based on response and context
 */
async function generateSuggestedActions(
  response: string,
  context?: { weather?: object; location?: object; time?: string }
): Promise<string[] | undefined> {
  try {
    // Generate contextual suggestions based on the response
    const suggestions: string[] = [];

    if (context?.weather && typeof context.weather === 'object') {
      const weather = context.weather as any;
      if (weather.condition === 'rainy') {
        suggestions.push('Listen to relaxing indoor music');
      } else if (weather.condition === 'sunny') {
        suggestions.push('Go for a walk outside');
      }
    }

    // Add time-based suggestions
    if (context?.time) {
      if (context.time.includes('morning')) {
        suggestions.push('Check daily Bible verse');
        suggestions.push('Plan your day');
      } else if (context.time.includes('evening')) {
        suggestions.push('Listen to peaceful music');
        suggestions.push('Reflect on the day');
      }
    }

    return suggestions.length > 0 ? suggestions : undefined;
  } catch (error) {
    // Silently fail on suggestion generation
    return undefined;
  }
}
