# Interactive Game System

A complete system for hosting live interactive games with students, similar to Kahoot or Twitch interactive streams.

## Components

### 1. Student Remote (Website)
- **Location**: `student-remote/`
- **Technology**: Next.js (for Vercel deployment)
- **Purpose**: Students use this website to join games and submit answers

### 2. Streaming App (Desktop)
- **Location**: `streaming-app/`
- **Technology**: Electron
- **Purpose**: Teacher control panel for managing games and viewing real-time responses

### 3. Database Schema
- **File**: `supabase-schema.sql`
- **Technology**: Supabase/PostgreSQL
- **Purpose**: Stores students, answers, games, and questions with real-time sync

## Setup Instructions

### 1. Supabase Setup
1. Create a new project at [supabase.com](https://supabase.com)
2. In the SQL editor, run the contents of `supabase-schema.sql`
3. Go to Settings > API to get your project URL and anon key

### 2. Student Remote Setup
1. Navigate to `student-remote/`
2. Copy `.env.local.example` to `.env.local`
3. Add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   ```
4. Install dependencies: `npm install`
5. Run locally: `npm run dev`
6. Deploy to Vercel: Connect your GitHub repo to Vercel and add environment variables

### 3. Streaming App Setup
1. Navigate to `streaming-app/`
2. Edit `renderer.js` and replace:
   ```javascript
   const supabaseUrl = 'YOUR_SUPABASE_URL'
   const supabaseKey = 'YOUR_SUPABASE_ANON_KEY'
   ```
3. Install dependencies: `npm install`
4. Run the app: `npm start`

## How to Use

### For Teachers:
1. Open the Streaming App
2. Click "Create Game" to generate a game code
3. Share the game code with students
4. Students visit your website and enter the code
5. Create questions with multiple choice options
6. Send questions to students and watch real-time responses

### For Students:
1. Visit the student remote website
2. Enter your name and the game code
3. Wait for questions to appear
4. Select answers and submit

## Features

- **Real-time Communication**: Instant updates between teacher and students
- **Live Response Tracking**: See answers as they come in
- **Student Management**: Track who's connected and when
- **Multiple Choice Questions**: Easy to create and analyze
- **Scalable**: Handles up to 200+ students
- **Stream-Ready**: Perfect for broadcasting while teaching

## Game Ideas

The system is designed to be flexible. You can implement:
- Quiz games (like Kahoot)
- Polls and surveys
- Interactive storytelling
- Choose-your-adventure games
- Real-time voting
- Pokemon-style community games

## Technical Notes

- Uses Supabase for real-time database synchronization
- Student website is stateless and scalable
- Teacher app runs locally for better performance
- All real-time features work through database subscriptions
- No WebSocket servers needed - Supabase handles it all