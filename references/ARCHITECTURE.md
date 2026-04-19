# Playlist Vibe Matcher - Technical Architecture

## 🏗️ Architecture Overview

This document outlines the technical architecture for Playlist Vibe Matcher, from MVP to scalable production system.

---

## 📐 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │   Web App    │  │  Mobile App  │  │   Browser    │         │
│  │  (React/JS)  │  │ (React Native│  │  Extension   │         │
│  │              │  │   Optional)  │  │  (Optional)  │         │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘         │
│         │                 │                  │                  │
└─────────┼─────────────────┼──────────────────┼──────────────────┘
          │                 │                  │
          └─────────────────┴──────────────────┘
                            │
          ┌─────────────────▼─────────────────┐
          │      API GATEWAY / EDGE           │
          │   (Vercel Edge Functions /       │
          │    Cloudflare Workers)            │
          └─────────────────┬─────────────────┘
                            │
          ┌─────────────────▼─────────────────┐
          │       APPLICATION LAYER           │
          ├───────────────────────────────────┤
          │  ┌─────────────────────────────┐  │
          │  │   Vibe Matching Engine      │  │
          │  └─────────────┬───────────────┘  │
          │                │                   │
          │  ┌─────────────▼───────────────┐  │
          │  │   AI Description Generator  │  │
          │  │   (Anthropic Claude API)    │  │
          │  └─────────────┬───────────────┘  │
          │                │                   │
          │  ┌─────────────▼───────────────┐  │
          │  │    Cache Layer (Redis)      │  │
          │  └─────────────────────────────┘  │
          └───────────────────────────────────┘
                            │
          ┌─────────────────▼─────────────────┐
          │         DATA LAYER                │
          ├───────────────────────────────────┤
          │  ┌────────────┐  ┌─────────────┐  │
          │  │  Vibe DB   │  │  User DB    │  │
          │  │ (Postgres) │  │ (Postgres)  │  │
          │  └────────────┘  └─────────────┘  │
          │  ┌────────────┐  ┌─────────────┐  │
          │  │ Analytics  │  │  File Store │  │
          │  │ (PostHog)  │  │    (S3)     │  │
          │  └────────────┘  └─────────────┘  │
          └───────────────────────────────────┘
                            │
          ┌─────────────────▼─────────────────┐
          │      EXTERNAL SERVICES            │
          ├───────────────────────────────────┤
          │  • Anthropic API (AI)             │
          │  • Spotify API (Optional)         │
          │  • Weather API (Optional)         │
          │  • Payment (Stripe)               │
          └───────────────────────────────────┘
```

---

## 🎨 Frontend Architecture

### Technology Stack (MVP)

#### Core Framework
- **Option A: React + Vite** (Recommended)
  - Fast development
  - Modern tooling
  - Great DX
  - Component reusability
  
- **Option B: Next.js 14+** (If SEO/SSR needed)
  - Server-side rendering
  - API routes built-in
  - Image optimization
  - Better SEO out of the box

- **Option C: Vanilla HTML/CSS/JS** (Simplest)
  - No build step
  - Minimal dependencies
  - Fast deployment
  - Good for true MVP

**Recommendation**: Start with React + Vite for MVP, migrate to Next.js if SEO becomes critical.

#### Styling
- **Tailwind CSS**: Utility-first, rapid development
- **CSS Modules** or **Styled Components**: Component-scoped styles
- **Framer Motion**: Smooth animations and transitions
- **CSS Variables**: Dynamic theming (light/dark mode, vibe colors)

#### State Management
- **MVP**: React Context + useState/useReducer
- **Later**: Zustand or Jotai (lightweight, simple)
- **Avoid**: Redux (overkill for this app)

#### Routing
- **React Router** (if multi-page SPA)
- **Next.js App Router** (if using Next.js)

### Component Architecture

```
src/
├── components/
│   ├── ui/                      # Reusable UI components
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   ├── Slider.jsx
│   │   ├── Select.jsx
│   │   └── GradientBackground.jsx
│   │
│   ├── layout/                  # Layout components
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── Container.jsx
│   │
│   ├── features/                # Feature-specific components
│   │   ├── MoodSelector/
│   │   │   ├── MoodSelector.jsx
│   │   │   ├── MoodButton.jsx
│   │   │   └── moodData.js
│   │   │
│   │   ├── ActivityPicker/
│   │   │   ├── ActivityPicker.jsx
│   │   │   └── activityData.js
│   │   │
│   │   ├── EnergySlider/
│   │   │   └── EnergySlider.jsx
│   │   │
│   │   ├── VibeResult/
│   │   │   ├── VibeCard.jsx
│   │   │   ├── GenreTag.jsx
│   │   │   ├── ArtistList.jsx
│   │   │   └── ColorPalette.jsx
│   │   │
│   │   └── VibeHistory/
│   │       ├── VibeHistory.jsx
│   │       └── HistoryItem.jsx
│   │
│   └── shared/                  # Shared utilities
│       ├── CopyButton.jsx
│       ├── ShareButton.jsx
│       └── LoadingSpinner.jsx
│
├── pages/                       # Page components
│   ├── Home.jsx
│   ├── About.jsx
│   └── History.jsx
│
├── hooks/                       # Custom React hooks
│   ├── useVibeGenerator.js
│   ├── useLocalStorage.js
│   ├── useTheme.js
│   └── useCopyToClipboard.js
│
├── services/                    # API services
│   ├── vibeService.js
│   ├── aiService.js
│   └── analyticsService.js
│
├── utils/                       # Utility functions
│   ├── vibeEngine.js
│   ├── colorGenerator.js
│   ├── shareImageGenerator.js
│   └── helpers.js
│
├── data/                        # Static data
│   ├── moods.js
│   ├── activities.js
│   ├── genres.js
│   ├── artists.js
│   └── seedVibes.js
│
├── styles/                      # Global styles
│   ├── globals.css
│   ├── themes.css
│   └── animations.css
│
├── config/                      # Configuration
│   ├── constants.js
│   └── apiConfig.js
│
└── App.jsx / main.jsx           # Entry point
```

### Data Flow

```
User Input (Mood, Activity, Energy)
        ↓
    Component State (React State)
        ↓
    Vibe Matching Engine (utils/vibeEngine.js)
        ↓
    Base Vibe Object (from seed data)
        ↓
    AI Enhancement (services/aiService.js)
        ↓
    Enhanced Vibe Object
        ↓
    Display in UI + Save to localStorage
        ↓
    User Actions (Copy, Share, Favorite)
```

### State Structure

```javascript
// Global App State
{
  currentVibe: {
    id: "vibe_123",
    mood: "melancholic",
    activity: "relaxing",
    energy: 3,
    timeOfDay: "evening",
    result: {
      name: "Velvet Melancholy",
      description: "Soft piano keys dancing with raindrops...",
      genres: ["ambient folk", "neo-classical", "slowcore"],
      artists: ["Ólafur Arnalds", "Cigarettes After Sex"],
      playlistNames: ["Rainy day piano", "melancholic indie"],
      colors: {
        primary: "#2D3561",
        secondary: "#5B4B8A",
        accent: "#8B7BA8"
      },
      searchTerms: ["sad beautiful music", "ambient piano"]
    },
    timestamp: "2026-04-19T10:30:00Z"
  },
  
  vibeHistory: [
    // Array of previous vibes
  ],
  
  favorites: [
    // Array of favorited vibe IDs
  ],
  
  userPreferences: {
    theme: "dark",
    enableAnimations: true
  },
  
  uiState: {
    isGenerating: false,
    error: null,
    showHistory: false
  }
}
```

---

## ⚙️ Backend Architecture

### Technology Stack (MVP)

#### Option A: Serverless (Recommended for MVP)
- **Platform**: Vercel, Netlify, or Cloudflare Workers
- **Functions**: Serverless API routes
- **Benefits**: 
  - Zero infrastructure management
  - Auto-scaling
  - Pay-per-use
  - Fast deployment
  - Free tier sufficient for MVP

#### Option B: Traditional Server (For Scale)
- **Runtime**: Node.js with Express
- **Deployment**: Railway, Render, or DigitalOcean
- **Benefits**:
  - More control
  - Better for heavy processing
  - WebSocket support

**Recommendation**: Start serverless, migrate to dedicated server if needed.

### API Design

#### RESTful Endpoints

```javascript
// Base URL: https://api.vibematcher.com/v1

// Vibe Generation
POST /vibes/generate
Request:
{
  "mood": "melancholic",
  "activity": "relaxing",
  "energy": 3,
  "timeOfDay": "evening"
}

Response:
{
  "id": "vibe_123",
  "name": "Velvet Melancholy",
  "description": "AI-generated poetic description...",
  "genres": ["ambient folk", "neo-classical"],
  "artists": ["Artist 1", "Artist 2"],
  "playlistNames": ["Playlist 1", "Playlist 2"],
  "colors": { "primary": "#2D3561", "secondary": "#5B4B8A" },
  "searchTerms": ["term1", "term2"],
  "cached": false
}

// Get Random Vibe
GET /vibes/random

// User History (if accounts added)
GET /users/:userId/vibes
POST /users/:userId/favorites
DELETE /users/:userId/favorites/:vibeId

// Analytics
POST /analytics/event
{
  "event": "vibe_generated",
  "properties": { ... }
}

// Health Check
GET /health
```

### Vibe Matching Engine

```javascript
// utils/vibeEngine.js

/**
 * Core vibe matching algorithm
 * Combines user inputs to find/generate matching vibe
 */

class VibeEngine {
  constructor(seedData) {
    this.vibeDatabase = seedData; // Pre-curated vibe combinations
    this.genreMap = this.buildGenreMap();
    this.artistMap = this.buildArtistMap();
  }
  
  /**
   * Generate vibe based on user input
   * @param {Object} input - User selections
   * @returns {Object} Base vibe object (before AI enhancement)
   */
  generateVibe(input) {
    const { mood, activity, energy, timeOfDay } = input;
    
    // 1. Calculate vibe score for each seed vibe
    const scoredVibes = this.vibeDatabase.map(vibe => ({
      ...vibe,
      score: this.calculateMatchScore(vibe, input)
    }));
    
    // 2. Get top 3 matches
    const topMatches = scoredVibes
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    
    // 3. Select best match or blend top matches
    const baseVibe = this.selectOrBlend(topMatches, input);
    
    // 4. Apply energy-based modifications
    const energyModified = this.applyEnergyModifiers(baseVibe, energy);
    
    // 5. Apply time-of-day nuances
    const timeModified = this.applyTimeModifiers(energyModified, timeOfDay);
    
    // 6. Generate color palette
    const withColors = {
      ...timeModified,
      colors: this.generateColorPalette(mood, energy, timeOfDay)
    };
    
    return withColors;
  }
  
  /**
   * Calculate how well a vibe matches user input
   */
  calculateMatchScore(vibe, input) {
    let score = 0;
    
    // Mood match (40% weight)
    if (vibe.primaryMood === input.mood) score += 40;
    if (vibe.secondaryMoods?.includes(input.mood)) score += 20;
    
    // Activity match (30% weight)
    if (vibe.activities?.includes(input.activity)) score += 30;
    
    // Energy match (20% weight)
    const energyDiff = Math.abs(vibe.energyLevel - input.energy);
    score += Math.max(0, 20 - (energyDiff * 4));
    
    // Time of day match (10% weight)
    if (vibe.timePreferences?.includes(input.timeOfDay)) score += 10;
    
    return score;
  }
  
  /**
   * Select single vibe or blend multiple vibes
   */
  selectOrBlend(topMatches, input) {
    // If clear winner (score >80), use it
    if (topMatches[0].score > 80) {
      return topMatches[0];
    }
    
    // Otherwise, blend top 2 vibes
    return this.blendVibes(topMatches[0], topMatches[1], input);
  }
  
  /**
   * Blend two vibes together
   */
  blendVibes(vibe1, vibe2, input) {
    return {
      genres: [...new Set([...vibe1.genres, ...vibe2.genres])].slice(0, 4),
      artists: [...new Set([...vibe1.artists, ...vibe2.artists])].slice(0, 6),
      playlistNames: this.generateBlendedPlaylistNames(vibe1, vibe2, input),
      energyLevel: Math.round((vibe1.energyLevel + vibe2.energyLevel) / 2),
      primaryMood: input.mood
    };
  }
  
  /**
   * Modify vibe based on energy level
   */
  applyEnergyModifiers(vibe, energyLevel) {
    const modifiers = {
      1: { tempoHint: "slow", intensityHint: "minimal" },
      2: { tempoHint: "relaxed", intensityHint: "gentle" },
      3: { tempoHint: "moderate", intensityHint: "balanced" },
      4: { tempoHint: "upbeat", intensityHint: "dynamic" },
      5: { tempoHint: "fast", intensityHint: "intense" }
    };
    
    return {
      ...vibe,
      ...modifiers[energyLevel]
    };
  }
  
  /**
   * Generate color palette based on mood and context
   */
  generateColorPalette(mood, energy, timeOfDay) {
    const moodColors = {
      happy: { hue: 45, saturation: 80 },     // Yellow-orange
      sad: { hue: 220, saturation: 60 },      // Blue
      energetic: { hue: 10, saturation: 90 }, // Red-orange
      calm: { hue: 180, saturation: 40 },     // Cyan
      melancholic: { hue: 260, saturation: 50 }, // Purple
      angry: { hue: 0, saturation: 85 },      // Red
      nostalgic: { hue: 30, saturation: 55 }, // Warm brown
      peaceful: { hue: 140, saturation: 45 }  // Green
    };
    
    const base = moodColors[mood] || { hue: 200, saturation: 50 };
    
    // Adjust lightness based on energy and time
    const lightness = this.calculateLightness(energy, timeOfDay);
    
    return {
      primary: `hsl(${base.hue}, ${base.saturation}%, ${lightness}%)`,
      secondary: `hsl(${(base.hue + 30) % 360}, ${base.saturation - 10}%, ${lightness + 10}%)`,
      accent: `hsl(${(base.hue + 60) % 360}, ${base.saturation + 10}%, ${lightness + 20}%)`
    };
  }
}

export default VibeEngine;
```

### AI Integration Layer

```javascript
// services/aiService.js

/**
 * Handles AI-powered vibe description generation
 */

import { Anthropic } from '@anthropic-ai/sdk';

class AIService {
  constructor(apiKey) {
    this.client = new Anthropic({ apiKey });
    this.cache = new Map(); // Simple in-memory cache
  }
  
  /**
   * Generate poetic vibe description using Claude
   */
  async generateVibeDescription(baseVibe, userInput) {
    // Check cache first
    const cacheKey = this.getCacheKey(baseVibe, userInput);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }
    
    const prompt = this.buildPrompt(baseVibe, userInput);
    
    try {
      const response = await this.client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });
      
      const description = response.content[0].text.trim();
      
      // Cache the result
      this.cache.set(cacheKey, description);
      
      return description;
    } catch (error) {
      console.error('AI generation failed:', error);
      // Fallback to template-based description
      return this.generateFallbackDescription(baseVibe);
    }
  }
  
  /**
   * Build AI prompt for vibe description
   */
  buildPrompt(baseVibe, userInput) {
    return `You are a poetic music curator. Generate a beautiful, evocative 2-3 sentence description for a music vibe with these characteristics:

Mood: ${userInput.mood}
Activity: ${userInput.activity}
Energy Level: ${userInput.energy}/5
Time of Day: ${userInput.timeOfDay}
Genres: ${baseVibe.genres.join(', ')}
Artists: ${baseVibe.artists.join(', ')}

The description should:
- Be poetic and evocative (like "Velvet melancholy for rainy souls")
- Capture the emotional essence
- Use sensory language (sound, texture, color)
- Be 2-3 sentences maximum
- Avoid clichés
- Feel personal and intimate

Write only the description, no preamble.`;
  }
  
  /**
   * Fallback for when AI fails
   */
  generateFallbackDescription(baseVibe) {
    const templates = [
      `A ${baseVibe.genres[0]} journey through ${baseVibe.primaryMood} soundscapes.`,
      `${baseVibe.genres[0]} meets ${baseVibe.genres[1]} in this ${baseVibe.primaryMood} collection.`,
      `Perfect for ${baseVibe.activities[0]}, blending ${baseVibe.genres.join(' and ')}.`
    ];
    
    return templates[Math.floor(Math.random() * templates.length)];
  }
  
  getCacheKey(baseVibe, userInput) {
    return JSON.stringify({
      mood: userInput.mood,
      activity: userInput.activity,
      genres: baseVibe.genres.slice(0, 2)
    });
  }
}

export default AIService;
```

---

## 💾 Data Layer

### Database Schema

#### Option A: PostgreSQL (For Production)

```sql
-- Users table (for future accounts feature)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW(),
  last_active TIMESTAMP,
  preferences JSONB
);

-- Vibes table (store generated vibes)
CREATE TABLE vibes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  
  -- Input parameters
  mood VARCHAR(50) NOT NULL,
  activity VARCHAR(50) NOT NULL,
  energy_level INTEGER CHECK (energy_level BETWEEN 1 AND 5),
  time_of_day VARCHAR(20),
  
  -- Generated output
  vibe_name VARCHAR(200),
  description TEXT,
  genres TEXT[], -- Array of genre strings
  artists TEXT[],
  playlist_names TEXT[],
  search_terms TEXT[],
  colors JSONB,
  
  -- Metadata
  ai_generated BOOLEAN DEFAULT false,
  cached BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  
  -- Indexes
  INDEX idx_mood (mood),
  INDEX idx_activity (activity),
  INDEX idx_user_created (user_id, created_at DESC)
);

-- Favorites table
CREATE TABLE favorites (
  user_id UUID REFERENCES users(id),
  vibe_id UUID REFERENCES vibes(id),
  created_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (user_id, vibe_id)
);

-- Analytics events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type VARCHAR(50) NOT NULL,
  user_id UUID REFERENCES users(id),
  vibe_id UUID REFERENCES vibes(id),
  properties JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_event_type_time (event_type, created_at DESC)
);
```

#### Option B: JSON Files (For MVP)

```javascript
// data/storage.json
{
  "vibes": [
    {
      "id": "vibe_123",
      "mood": "melancholic",
      "activity": "relaxing",
      "energyLevel": 3,
      "timeOfDay": "evening",
      "result": { /* vibe object */ },
      "timestamp": "2026-04-19T10:30:00Z"
    }
  ],
  "analytics": {
    "totalVibes": 1234,
    "popularMoods": { "happy": 450, "calm": 380 },
    "popularActivities": { "working": 500 }
  }
}
```

### Caching Strategy

```javascript
// services/cacheService.js

/**
 * Multi-layer caching for performance
 */

class CacheService {
  constructor() {
    // Layer 1: In-memory cache (fastest, limited size)
    this.memoryCache = new Map();
    this.maxMemorySize = 100;
    
    // Layer 2: Browser localStorage (persists across sessions)
    this.useLocalStorage = typeof window !== 'undefined';
    
    // Layer 3: Redis (server-side, for future)
    this.redisClient = null;
  }
  
  /**
   * Get cached vibe
   */
  async get(key) {
    // Try memory first
    if (this.memoryCache.has(key)) {
      return this.memoryCache.get(key);
    }
    
    // Try localStorage
    if (this.useLocalStorage) {
      const cached = localStorage.getItem(`vibe_${key}`);
      if (cached) {
        const data = JSON.parse(cached);
        // Check if not expired (24 hour TTL)
        if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
          return data.value;
        }
      }
    }
    
    // Try Redis (if connected)
    if (this.redisClient) {
      const cached = await this.redisClient.get(`vibe:${key}`);
      if (cached) return JSON.parse(cached);
    }
    
    return null;
  }
  
  /**
   * Set cache
   */
  async set(key, value, ttl = 86400) {
    // Set in memory
    if (this.memoryCache.size >= this.maxMemorySize) {
      // Remove oldest entry
      const firstKey = this.memoryCache.keys().next().value;
      this.memoryCache.delete(firstKey);
    }
    this.memoryCache.set(key, value);
    
    // Set in localStorage
    if (this.useLocalStorage) {
      try {
        localStorage.setItem(`vibe_${key}`, JSON.stringify({
          value,
          timestamp: Date.now()
        }));
      } catch (e) {
        // localStorage full, ignore
      }
    }
    
    // Set in Redis
    if (this.redisClient) {
      await this.redisClient.setex(`vibe:${key}`, ttl, JSON.stringify(value));
    }
  }
  
  /**
   * Generate cache key from inputs
   */
  generateKey(input) {
    const { mood, activity, energy, timeOfDay } = input;
    return `${mood}_${activity}_${energy}_${timeOfDay}`;
  }
}

export default CacheService;
```

---

## 📊 Analytics & Monitoring

### Analytics Stack

```javascript
// services/analyticsService.js

class AnalyticsService {
  constructor() {
    this.posthog = null; // Or Plausible, Mixpanel, etc.
  }
  
  /**
   * Track vibe generation
   */
  trackVibeGenerated(input, result) {
    this.track('vibe_generated', {
      mood: input.mood,
      activity: input.activity,
      energy: input.energy,
      timeOfDay: input.timeOfDay,
      vibeId: result.id,
      vibeName: result.name,
      cached: result.cached
    });
  }
  
  /**
   * Track user actions
   */
  trackCopyVibe(vibeId) {
    this.track('vibe_copied', { vibeId });
  }
  
  trackShareVibe(vibeId, platform) {
    this.track('vibe_shared', { vibeId, platform });
  }
  
  trackFavoriteVibe(vibeId) {
    this.track('vibe_favorited', { vibeId });
  }
  
  /**
   * Send to analytics provider
   */
  track(event, properties) {
    if (this.posthog) {
      this.posthog.capture(event, properties);
    }
    
    // Also send to backend for aggregation
    this.sendToBackend(event, properties);
  }
  
  async sendToBackend(event, properties) {
    try {
      await fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, properties, timestamp: Date.now() })
      });
    } catch (error) {
      console.error('Analytics failed:', error);
    }
  }
}

export default AnalyticsService;
```

### Key Metrics to Track

```javascript
const metrics = {
  // Usage Metrics
  totalVibesGenerated: 0,
  uniqueUsers: 0,
  returningUsers: 0,
  avgSessionDuration: 0,
  
  // Engagement Metrics
  copyRate: 0.0, // % of vibes copied
  shareRate: 0.0, // % of vibes shared
  favoriteRate: 0.0, // % of vibes favorited
  returnRate: 0.0, // % of users returning
  
  // Content Metrics
  popularMoods: { happy: 0, sad: 0 },
  popularActivities: { working: 0, relaxing: 0 },
  popularTimeOfDay: { morning: 0, evening: 0 },
  avgEnergyLevel: 0,
  
  // Performance Metrics
  avgLoadTime: 0,
  aiGenerationTime: 0,
  cacheHitRate: 0.0,
  errorRate: 0.0
};
```

---

## 🔐 Security Considerations

### API Security

```javascript
// middleware/rateLimiter.js

/**
 * Rate limiting to prevent abuse
 */

import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // 50 requests per window
  message: 'Too many vibes generated. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export default limiter;
```

### Environment Variables

```bash
# .env.example

# Anthropic API
ANTHROPIC_API_KEY=your_api_key_here

# Database (if using PostgreSQL)
DATABASE_URL=postgresql://user:password@localhost:5432/vibematcher

# Redis (optional)
REDIS_URL=redis://localhost:6379

# Analytics
POSTHOG_API_KEY=your_posthog_key

# External APIs (optional)
SPOTIFY_CLIENT_ID=your_spotify_id
SPOTIFY_CLIENT_SECRET=your_spotify_secret
WEATHER_API_KEY=your_weather_key

# App Config
NODE_ENV=development
API_BASE_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173

# Security
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:5173
```

### CORS Configuration

```javascript
// middleware/cors.js

const corsOptions = {
  origin: process.env.FRONTEND_URL,
  methods: ['GET', 'POST'],
  credentials: true,
  optionsSuccessStatus: 200
};
```

---

## 🚀 Deployment Architecture

### MVP Deployment (Vercel)

```yaml
# vercel.json
{
  "functions": {
    "api/**/*.js": {
      "memory": 1024,
      "maxDuration": 10
    }
  },
  "env": {
    "ANTHROPIC_API_KEY": "@anthropic-api-key"
  },
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/$1"
    }
  ]
}
```

### Production Deployment (Scalable)

```
┌─────────────────────────────────────────┐
│         CDN (Cloudflare)                │
│  - Static assets caching                │
│  - DDoS protection                      │
│  - SSL/TLS                              │
└────────────┬────────────────────────────┘
             │
┌────────────▼────────────────────────────┐
│      Load Balancer (AWS ALB)            │
└────────────┬────────────────────────────┘
             │
     ┌───────┴───────┐
     │               │
┌────▼─────┐   ┌────▼─────┐
│ App      │   │ App      │
│ Server 1 │   │ Server 2 │
│ (Node.js)│   │ (Node.js)│
└────┬─────┘   └────┬─────┘
     │               │
     └───────┬───────┘
             │
     ┌───────┴────────┬──────────┐
     │                │          │
┌────▼─────┐   ┌─────▼──┐  ┌───▼────┐
│PostgreSQL│   │ Redis  │  │   S3   │
│ (RDS)    │   │(Cache) │  │(Assets)│
└──────────┘   └────────┘  └────────┘
```

---

## 🧪 Testing Strategy

### Testing Pyramid

```
        ┌─────────────┐
        │   E2E (5%)  │ ← Cypress, Playwright
        ├─────────────┤
        │Integration  │ ← API tests, Component integration
        │   (15%)     │
        ├─────────────┤
        │    Unit     │ ← Jest, Vitest
        │   (80%)     │
        └─────────────┘
```

### Unit Tests Example

```javascript
// __tests__/vibeEngine.test.js

import VibeEngine from '../utils/vibeEngine';
import seedData from '../data/seedVibes';

describe('VibeEngine', () => {
  let engine;
  
  beforeEach(() => {
    engine = new VibeEngine(seedData);
  });
  
  test('generates vibe for happy mood', () => {
    const input = {
      mood: 'happy',
      activity: 'working',
      energy: 4,
      timeOfDay: 'morning'
    };
    
    const vibe = engine.generateVibe(input);
    
    expect(vibe).toBeDefined();
    expect(vibe.genres).toBeInstanceOf(Array);
    expect(vibe.genres.length).toBeGreaterThan(0);
    expect(vibe.colors).toHaveProperty('primary');
  });
  
  test('generates different vibes for different inputs', () => {
    const input1 = { mood: 'happy', activity: 'working', energy: 5, timeOfDay: 'morning' };
    const input2 = { mood: 'sad', activity: 'relaxing', energy: 2, timeOfDay: 'evening' };
    
    const vibe1 = engine.generateVibe(input1);
    const vibe2 = engine.generateVibe(input2);
    
    expect(vibe1.colors.primary).not.toBe(vibe2.colors.primary);
    expect(vibe1.genres).not.toEqual(vibe2.genres);
  });
});
```

---

## 📦 Build & Deployment

### Build Process

```json
// package.json scripts
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "test:e2e": "playwright test",
    "lint": "eslint src",
    "format": "prettier --write src",
    "deploy": "vercel --prod"
  }
}
```

### CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml

name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm test
      
  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

---

## 📈 Performance Optimization

### Frontend Performance

```javascript
// Performance optimizations checklist

const optimizations = {
  // Code splitting
  lazyLoading: 'React.lazy() for routes',
  
  // Asset optimization
  imageOptimization: 'WebP format, lazy loading, srcset',
  fontOptimization: 'Font subsetting, preload',
  
  // Caching
  serviceWorker: 'Cache static assets',
  apiCaching: 'Cache vibe results',
  
  // Bundle size
  treeshaking: 'Remove unused code',
  minification: 'Minify JS/CSS',
  compression: 'Gzip/Brotli',
  
  // Runtime performance
  memoization: 'React.memo for expensive components',
  virtualLists: 'For long history lists',
  debouncing: 'For user inputs'
};
```

### Performance Budget

```javascript
const performanceBudget = {
  // Load time
  firstContentfulPaint: '< 1.5s',
  largestContentfulPaint: '< 2.5s',
  timeToInteractive: '< 3.5s',
  
  // Bundle size
  mainBundle: '< 150KB (gzipped)',
  totalAssets: '< 500KB',
  
  // API
  apiResponseTime: '< 500ms (cached)',
  aiGenerationTime: '< 3s (uncached)'
};
```

---

**Document Version**: 1.0  
**Last Updated**: April 19, 2026  
**Next Review**: After MVP completion