import type { FastifyRequest, FastifyReply } from 'fastify';
import axios from 'axios';
import FormData from 'form-data';
import { Readable } from 'stream';
import type { App } from '../index.js';

interface TranscribeResponse {
  transcription: string;
  language: string;
}

interface SynthesizeBody {
  text: string;
  voice?: string;
}

interface SynthesizeResponse {
  audioUrl: string;
}

interface WakeWordResponse {
  detected: boolean;
  transcription: string;
}

const WAKE_WORDS = ['hey joey', 'hey joe'];

export function registerVoiceRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * POST /api/voice/transcribe
   * Transcribe audio file to text using OpenAI Whisper API
   */
  app.fastify.post(
    '/api/voice/transcribe',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<TranscribeResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Starting audio transcription');

      try {
        const openaiApiKey = process.env.OPENAI_API_KEY;
        if (!openaiApiKey) {
          app.logger.warn('OpenAI API key not configured');
          return reply
            .status(500)
            .send({ error: 'Transcription service not configured' });
        }

        // Get the audio file from multipart form data
        const data = await request.file();
        if (!data) {
          app.logger.warn({ userId }, 'No audio file provided');
          return reply.status(400).send({ error: 'No audio file provided' });
        }

        let buffer: Buffer;
        try {
          buffer = await data.toBuffer();
        } catch (err) {
          app.logger.error(
            { err, userId },
            'File size limit exceeded'
          );
          return reply.status(413).send({ error: 'File size limit exceeded' });
        }

        // Call OpenAI Whisper API using form-data
        const formData = new FormData();
        formData.append('file', Readable.from(buffer), 'audio.webm');
        formData.append('model', 'whisper-1');

        const response = await axios.post(
          'https://api.openai.com/v1/audio/transcriptions',
          formData,
          {
            headers: {
              Authorization: `Bearer ${openaiApiKey}`,
              ...formData.getHeaders(),
            },
          }
        );

        const text = response.data.text || '';
        const language = response.data.language || 'unknown';

        app.logger.info(
          {
            userId,
            language,
            textLength: text.length,
          },
          'Audio transcription completed'
        );

        return {
          transcription: text,
          language,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId },
          'Failed to transcribe audio'
        );
        throw error;
      }
    }
  );

  /**
   * POST /api/voice/synthesize
   * Generate speech from text using OpenAI TTS API
   */
  app.fastify.post(
    '/api/voice/synthesize',
    async (
      request: FastifyRequest<{ Body: SynthesizeBody }>,
      reply: FastifyReply
    ): Promise<SynthesizeResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { text } = request.body;
      const userId = session.user.id;

      app.logger.info(
        { userId, textLength: text.length },
        'Starting text-to-speech synthesis'
      );

      try {
        const openaiApiKey = process.env.OPENAI_API_KEY;
        if (!openaiApiKey) {
          app.logger.warn('OpenAI API key not configured');
          return reply
            .status(500)
            .send({ error: 'Speech synthesis service not configured' });
        }

        if (!text || text.trim().length === 0) {
          app.logger.warn({ userId }, 'Empty text provided for synthesis');
          return reply.status(400).send({ error: 'Text cannot be empty' });
        }

        // Call OpenAI TTS API
        const response = await axios.post(
          'https://api.openai.com/v1/audio/speech',
          {
            model: 'tts-1',
            voice: 'alloy', // Friendly male voice
            input: text,
          },
          {
            headers: {
              Authorization: `Bearer ${openaiApiKey}`,
            },
            responseType: 'arraybuffer',
          }
        );

        const audioBuffer = Buffer.from(response.data);
        const audioBase64 = audioBuffer.toString('base64');
        const audioUrl = `data:audio/mpeg;base64,${audioBase64}`;

        app.logger.info(
          {
            userId,
            textLength: text.length,
            audioSize: audioBuffer.length,
          },
          'Text-to-speech synthesis completed'
        );

        return { audioUrl };
      } catch (error) {
        app.logger.error(
          { err: error, userId, textLength: text.length },
          'Failed to synthesize speech'
        );
        throw error;
      }
    }
  );

  /**
   * POST /api/voice/wake-word
   * Detect wake words in audio
   */
  app.fastify.post(
    '/api/voice/wake-word',
    async (
      request: FastifyRequest,
      reply: FastifyReply
    ): Promise<WakeWordResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const userId = session.user.id;

      app.logger.info({ userId }, 'Starting wake word detection');

      try {
        const openaiApiKey = process.env.OPENAI_API_KEY;
        if (!openaiApiKey) {
          app.logger.warn('OpenAI API key not configured');
          return reply
            .status(500)
            .send({ error: 'Wake word detection service not configured' });
        }

        // Get the audio file from multipart form data
        const data = await request.file();
        if (!data) {
          app.logger.warn({ userId }, 'No audio file provided for wake word');
          return reply.status(400).send({ error: 'No audio file provided' });
        }

        let buffer: Buffer;
        try {
          buffer = await data.toBuffer();
        } catch (err) {
          app.logger.error(
            { err, userId },
            'File size limit exceeded for wake word'
          );
          return reply.status(413).send({ error: 'File size limit exceeded' });
        }

        // Call OpenAI Whisper API to transcribe using form-data
        const formData = new FormData();
        formData.append('file', Readable.from(buffer), 'audio.webm');
        formData.append('model', 'whisper-1');

        const response = await axios.post(
          'https://api.openai.com/v1/audio/transcriptions',
          formData,
          {
            headers: {
              Authorization: `Bearer ${openaiApiKey}`,
              ...formData.getHeaders(),
            },
          }
        );

        const text = response.data.text || '';

        // Check for wake words (case-insensitive)
        const lowerText = text.toLowerCase().trim();
        const detected = WAKE_WORDS.some((wakeWord) =>
          lowerText.includes(wakeWord)
        );

        app.logger.info(
          {
            userId,
            detected,
            transcription: text,
          },
          'Wake word detection completed'
        );

        return {
          detected,
          transcription: text,
        };
      } catch (error) {
        app.logger.error(
          { err: error, userId },
          'Failed to detect wake word'
        );
        throw error;
      }
    }
  );
}
