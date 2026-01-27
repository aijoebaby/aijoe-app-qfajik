import { createApplication } from "@specific-dev/framework";
import * as appSchema from './db/schema.js';
import * as authSchema from './db/auth-schema.js';
import { registerChatRoutes } from './routes/chat.js';
import { registerPreferencesRoutes } from './routes/preferences.js';
import { registerMusicRoutes } from './routes/music.js';
import { registerBibleRoutes } from './routes/bible.js';
import { registerWeatherRoutes } from './routes/weather.js';
import { registerSuggestionsRoutes } from './routes/suggestions.js';
import { registerVoiceRoutes } from './routes/voice.js';

const schema = { ...appSchema, ...authSchema };

// Create application with schema for full database type support
export const app = await createApplication(schema);

// Export App type for use in route files
export type App = typeof app;

// Enable authentication
app.withAuth();

// Register routes - AFTER app is created
registerChatRoutes(app);
registerPreferencesRoutes(app);
registerMusicRoutes(app);
registerBibleRoutes(app);
registerWeatherRoutes(app);
registerSuggestionsRoutes(app);
registerVoiceRoutes(app);

await app.run();
app.logger.info('Application running');
