import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import axios from 'axios';
import type { App } from '../index.js';

interface WeatherBody {
  latitude: number;
  longitude: number;
}

interface WeatherResponse {
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  city: string;
}

export function registerWeatherRoutes(app: App) {
  const requireAuth = app.requireAuth();

  /**
   * POST /api/weather
   * Get weather for a location using OpenWeatherMap API
   */
  app.fastify.post(
    '/api/weather',
    async (
      request: FastifyRequest<{ Body: WeatherBody }>,
      reply: FastifyReply
    ): Promise<WeatherResponse> => {
      const session = await requireAuth(request, reply);
      if (!session) return;

      const { latitude, longitude } = request.body;
      const userId = session.user.id;

      app.logger.info(
        { userId, latitude, longitude },
        'Fetching weather data'
      );

      try {
        const apiKey = process.env.OPENWEATHER_API_KEY;
        if (!apiKey) {
          app.logger.warn('OpenWeatherMap API key not configured');
          return reply
            .status(500)
            .send({ error: 'Weather service not configured' });
        }

        // Get weather data
        const weatherResponse = await axios.get(
          'https://api.openweathermap.org/data/2.5/weather',
          {
            params: {
              lat: latitude,
              lon: longitude,
              appid: apiKey,
              units: 'metric',
            },
          }
        );

        const data = weatherResponse.data;
        const weather: WeatherResponse = {
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].main,
          description: data.weather[0].description,
          humidity: data.main.humidity,
          windSpeed: data.wind.speed,
          city: data.name,
        };

        app.logger.info(
          {
            userId,
            city: weather.city,
            temperature: weather.temperature,
            condition: weather.condition,
          },
          'Weather data retrieved successfully'
        );

        return weather;
      } catch (error) {
        app.logger.error(
          { err: error, userId, latitude, longitude },
          'Failed to fetch weather data'
        );
        throw error;
      }
    }
  );
}
