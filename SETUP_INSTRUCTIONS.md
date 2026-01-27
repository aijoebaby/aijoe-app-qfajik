
# AIJoe App - Setup & Testing Guide

## 🚀 Quick Start

Your AIJoe app is now fully integrated with the backend API!

### Backend URL
```
https://tqhucza97bg8wv9uhzkskhuaecdbnvvp.app.specular.dev
```

## 📱 How to Test

### 1. Start the App

```bash
npm run dev
```

Then press:
- `w` for web
- `i` for iOS simulator
- `a` for Android emulator

### 2. Create an Account

When the app launches, you'll see the authentication screen:

1. Click "Sign Up"
2. Enter your details:
   - **Email**: `demo@aijoe.com`
   - **Password**: `Demo123!`
   - **Name**: `Demo User` (optional)
3. Click "Sign Up"

### 3. Test Features

#### Home Screen
- ✅ View current weather (requires location permission)
- ✅ Read daily Bible verse
- ✅ See personalized suggestions
- ✅ Quick access to all features

#### Chat
- ✅ Have conversations with AIJoe
- ✅ Context-aware responses
- ✅ View chat history
- ✅ Clear history

#### Music
- ✅ Search for songs on YouTube
- ✅ Play music with full controls
- ✅ Add songs to favorites
- ✅ Remove from favorites

#### Bible
- ✅ Read daily verse
- ✅ Search verses by topic (love, faith, hope, etc.)
- ✅ Get random verses
- ✅ Browse popular topics

#### Profile
- ✅ Set conversation style (friendly, casual, formal, encouraging)
- ✅ Add favorite music genres
- ✅ Add frequent topics
- ✅ Sign out

#### Voice
- ✅ Record voice commands
- ✅ Get AI responses
- ✅ Text-to-speech playback

## 🔐 Authentication

### Email/Password
- Sign up with any email and password
- Sign in with your credentials
- Session persists across app restarts

### OAuth (Optional)
- Google Sign-In (requires backend configuration)
- Apple Sign-In (iOS only, requires backend configuration)

## 🧪 Testing Checklist

### Authentication
- [ ] Sign up with email/password
- [ ] Sign in with email/password
- [ ] Session persists after app restart
- [ ] Sign out works correctly

### Home Screen
- [ ] Weather loads with location permission
- [ ] Daily verse displays
- [ ] Suggestions appear
- [ ] Quick actions navigate correctly

### Chat
- [ ] Send messages
- [ ] Receive AI responses
- [ ] View chat history
- [ ] Clear history

### Music
- [ ] Search for songs
- [ ] Play music
- [ ] Add to favorites
- [ ] Remove from favorites
- [ ] View favorites list

### Bible
- [ ] Daily verse loads
- [ ] Search by topic works
- [ ] Random verse works
- [ ] Popular topics clickable

### Profile
- [ ] Load preferences
- [ ] Change conversation style
- [ ] Add/remove music genres
- [ ] Add/remove topics
- [ ] Sign out

### Voice
- [ ] Record voice
- [ ] Get transcription
- [ ] Receive AI response
- [ ] Hear text-to-speech

## 🐛 Common Issues

### "Backend URL not configured"
- The backend URL is already set in `app.json`
- If you see this error, restart the dev server

### "Authentication token not found"
- Sign out and sign in again
- Clear app data and restart

### "Location permission denied"
- Grant location permission in device settings
- Weather feature requires location access

### OAuth not working
- OAuth requires backend configuration
- Contact backend admin to set up OAuth providers

## 📊 API Endpoints Used

### Public Endpoints
- `GET /api/bible/daily` - Daily Bible verse
- `GET /api/bible/random` - Random verse
- `POST /api/bible/search` - Search verses by topic
- `POST /api/weather` - Get weather data

### Authenticated Endpoints
- `POST /api/chat` - Send chat message
- `GET /api/chat/history` - Get chat history
- `DELETE /api/chat/history` - Clear history
- `POST /api/music/search` - Search music
- `GET /api/music/favorites` - Get favorites
- `POST /api/music/favorites` - Add favorite
- `DELETE /api/music/favorites/:id` - Remove favorite
- `GET /api/preferences` - Get user preferences
- `PUT /api/preferences` - Update preferences
- `POST /api/suggestions` - Get suggestions

## 🎯 Demo User Credentials

For testing, you can use:

**Email**: `demo@aijoe.com`
**Password**: `Demo123!`

Or create your own account with any email/password combination.

## 📝 Notes

- All API calls include proper error handling
- Loading states are shown during operations
- Session tokens are automatically refreshed every 5 minutes
- The app works offline for cached data
- Dark mode is fully supported

## 🆘 Need Help?

If you encounter any issues:

1. Check the console logs for detailed error messages
2. Verify the backend is running at the URL above
3. Ensure you're signed in for authenticated endpoints
4. Try signing out and signing in again
5. Restart the dev server

---

**Happy Testing! 🎉**

Your AIJoe app is ready to use with full backend integration.
