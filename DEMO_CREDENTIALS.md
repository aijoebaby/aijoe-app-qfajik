
# 🎯 AIJoe App - Demo Credentials & Testing Guide

## 🔐 Demo User Credentials

### Option 1: Create Your Own Account
1. Launch the app
2. Click "Sign Up"
3. Enter any email and password (e.g., `test@example.com` / `Test123!`)
4. Click "Sign Up"

### Option 2: Use Pre-configured Demo Account
If the backend has been seeded with demo data:

**Email:** `demo@aijoe.com`
**Password:** `Demo123!`

---

## 🧪 Complete Testing Flow

### 1. Authentication Testing

#### Sign Up Flow
1. Launch app → Auth screen appears
2. Click "Sign Up"
3. Enter:
   - Name: `Test User`
   - Email: `test@aijoe.com`
   - Password: `Test123!`
4. Click "Sign Up"
5. ✅ Should redirect to home screen
6. ✅ Session should persist after app restart

#### Sign In Flow
1. If signed out, click "Sign In"
2. Enter credentials
3. Click "Sign In"
4. ✅ Should redirect to home screen

#### OAuth Flow (Optional)
1. Click "Continue with Google"
2. ✅ Web: Popup opens → Sign in → Redirects back
3. ✅ Native: Browser opens → Sign in → Deep link back

---

### 2. Home Screen Testing

#### Weather Widget
1. Grant location permission when prompted
2. ✅ Weather should load with temperature and city
3. ✅ Should show current conditions

#### Daily Verse
1. ✅ Bible verse should display
2. ✅ Reference should be shown (e.g., "John 3:16")

#### Suggestions
1. ✅ 3-5 suggestions should appear
2. Click a suggestion
3. ✅ Should navigate to appropriate screen

#### Quick Actions
1. Click each action button:
   - Chat → Opens chat screen
   - Music → Opens music screen
   - Bible → Opens bible screen
   - Voice → Opens voice screen

---

### 3. Chat Testing

#### Send Message
1. Type: "Hello, how are you?"
2. Click send
3. ✅ Message appears in chat
4. ✅ AI response appears below
5. ✅ Response should be context-aware

#### View History
1. Send multiple messages
2. Close and reopen app
3. ✅ Chat history should persist

#### Clear History
1. Click trash icon in header
2. ✅ History should clear
3. ✅ Welcome message should appear

---

### 4. Music Testing

#### Search Music
1. Type: "worship songs"
2. Click search
3. ✅ Results should appear with thumbnails
4. ✅ Each result should have title and artist

#### Play Music
1. Click play button on a song
2. ✅ Song should start playing
3. ✅ Now Playing bar should appear at bottom
4. Click pause
5. ✅ Music should pause

#### Add to Favorites
1. Click heart icon on a song
2. ✅ Heart should fill in
3. Click "Favorites" tab
4. ✅ Song should appear in favorites

#### Remove from Favorites
1. In favorites list, click filled heart
2. ✅ Song should be removed from favorites

---

### 5. Bible Testing

#### Daily Verse
1. ✅ Verse should display on screen load
2. ✅ Reference and topic should show

#### Search by Topic
1. Click "Search by Topic"
2. Type: "love"
3. Click search
4. ✅ Multiple verses about love should appear

#### Popular Topics
1. Click a popular topic chip (e.g., "faith")
2. ✅ Verses about that topic should appear

#### Random Verse
1. Click shuffle icon in header
2. ✅ New random verse should appear

---

### 6. Profile Testing

#### View Preferences
1. Navigate to Profile tab
2. ✅ Current preferences should load
3. ✅ Email should display

#### Change Conversation Style
1. Click different style buttons
2. ✅ Selected style should highlight
3. ✅ Changes should save automatically

#### Add Music Genre
1. Type: "Gospel"
2. Click + button
3. ✅ Genre should appear as tag
4. Click X on tag
5. ✅ Genre should be removed

#### Add Topic
1. Type: "Prayer"
2. Click + button
3. ✅ Topic should appear as tag
4. Click X on tag
5. ✅ Topic should be removed

#### Sign Out
1. Click "Sign Out" button
2. ✅ Should redirect to auth screen
3. ✅ Session should be cleared

---

### 7. Voice Testing

#### Record Voice
1. Click microphone button
2. Speak: "Hello AIJoe"
3. Click stop button
4. ✅ Transcription should appear
5. ✅ AI response should appear
6. ✅ Response should be spoken aloud

#### Stop Speaking
1. While AI is speaking, click "Stop Speaking"
2. ✅ Speech should stop immediately

#### Clear Conversation
1. Click trash icon in header
2. ✅ Transcription and response should clear

---

## 🐛 Expected Behaviors

### Loading States
- ✅ Spinner shows during API calls
- ✅ Buttons disable during submission
- ✅ Loading text appears for long operations

### Error Handling
- ✅ Modal appears for errors
- ✅ User-friendly error messages
- ✅ Console logs detailed errors

### Offline Mode
- ✅ App shows offline message
- ✅ Cached data still accessible
- ✅ Changes sync when back online

### Session Management
- ✅ Session persists across app restarts
- ✅ Token refreshes automatically
- ✅ No re-login required

---

## 📊 Test Results Checklist

### Authentication
- [ ] Sign up works
- [ ] Sign in works
- [ ] Session persists
- [ ] Sign out works
- [ ] OAuth works (if configured)

### Home Screen
- [ ] Weather loads
- [ ] Daily verse displays
- [ ] Suggestions appear
- [ ] Quick actions work

### Chat
- [ ] Messages send
- [ ] Responses received
- [ ] History persists
- [ ] Clear history works

### Music
- [ ] Search works
- [ ] Music plays
- [ ] Favorites add
- [ ] Favorites remove

### Bible
- [ ] Daily verse loads
- [ ] Search works
- [ ] Random verse works
- [ ] Topics clickable

### Profile
- [ ] Preferences load
- [ ] Style changes
- [ ] Genres add/remove
- [ ] Topics add/remove
- [ ] Sign out works

### Voice
- [ ] Recording works
- [ ] Transcription appears
- [ ] Response received
- [ ] Speech plays

---

## 🎯 Success Criteria

All features should:
1. ✅ Load without errors
2. ✅ Display data correctly
3. ✅ Handle user input properly
4. ✅ Show loading states
5. ✅ Display error messages
6. ✅ Persist data correctly
7. ✅ Work offline (cached data)
8. ✅ Support dark mode

---

## 📞 Support

If any test fails:
1. Check console logs for errors
2. Verify backend is running
3. Ensure you're signed in
4. Try signing out and in again
5. Restart the dev server

---

**Happy Testing! 🎉**

All features are integrated and ready for validation.
