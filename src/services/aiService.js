/**
 * AI Service — Gemini API integration for poetic vibe descriptions
 * Falls back to template-based descriptions if API fails.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

let genAI = null;
let model = null;

function getModel() {
  if (!API_KEY || API_KEY === 'your_gemini_api_key_here') return null;
  if (!genAI) {
    genAI = new GoogleGenerativeAI(API_KEY);
    model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
  }
  return model;
}

// In-memory cache for descriptions
const descriptionCache = new Map();

/**
 * Generate a poetic vibe description using Gemini
 */
export async function generateVibeDescription(vibeData, language = 'english', userFavorites = []) {
  const cacheKey = `${vibeData.mood}_${vibeData.activity}_${vibeData.energy}_${vibeData.timeOfDay}_${language}`;

  // Return cached if available
  if (descriptionCache.has(cacheKey)) {
    return descriptionCache.get(cacheKey);
  }

  const aiModel = getModel();
  if (!aiModel) {
    // No API key — use fallback
    return generateFallbackDescription(vibeData);
  }

  try {
    let favoritesContext = "";
    if (userFavorites && userFavorites.length > 0) {
      const pastGenres = [...new Set(userFavorites.flatMap(v => v.genres || []))].slice(0, 5);
      if (pastGenres.length > 0) {
        favoritesContext = `The user has a known preference for these genres: ${pastGenres.join(', ')}. Try to tailor the vibe to implicitly acknowledge these preferences.`;
      }
    }

    const prompt = `You are an expert Indian music curator, deeply knowledgeable about Bollywood, Sufi, Ghazal, Indian Indie, and local pop scenes. Generate a beautiful, evocative response for a music vibe based on these characteristics:

Mood: ${vibeData.mood}
Activity: ${vibeData.activity}
Energy Level: ${vibeData.energy}/5
Time of Day: ${vibeData.timeOfDay}
Genres: ${vibeData.genres.join(', ')}
Artists similar to: ${vibeData.artists.join(', ')}

${favoritesContext}

Make sure your description and name deeply resonate with Indian culture, monsoon nostalgia, chai breaks, late-night auto rides, grand weddings, or meditative spirituality where appropriate.

CRUCIAL: The output text MUST be in ${language.toUpperCase()}. If it is 'hindi' or 'punjabi', you may provide the native script or Latin script (Hinglish), but ensure the tone matches the language. 

Respond in this exact JSON format (no markdown, no code blocks, just raw JSON):
{
  "name": "A creative 2-4 word vibe name in ${language.toUpperCase()} (e.g. 'Barsaat Ke Din', 'Mumbai Local', etc.)",
  "description": "A poetic 2-3 sentence description using sensory language in ${language.toUpperCase()}. Make it feel personal and intimate. No clichés."
}`;

    const result = await aiModel.generateContent(prompt);
    const text = result.response.text().trim();
    
    // Parse the JSON response — handle possible markdown wrapping
    let cleaned = text;
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/```(?:json)?\n?/g, '').trim();
    }
    
    const parsed = JSON.parse(cleaned);
    const output = {
      name: parsed.name || generateFallbackName(vibeData),
      description: parsed.description || generateFallbackDescription(vibeData).description,
    };

    descriptionCache.set(cacheKey, output);
    return output;
  } catch (error) {
    console.warn('AI generation failed, using fallback:', error.message);
    return generateFallbackDescription(vibeData);
  }
}

/**
 * Fallback name generator
 */
function generateFallbackName(vibeData) {
  const nameMap = {
    happy: ['Desi Dance Anthem', 'Shaadi Vibes', 'Golden Hour Gully', 'Chai & Sunshine'],
    sad: ['Midnight Ghazals', 'Monsoon Tears', 'Sufi Heartbreak', 'Fading Memories'],
    energetic: ['Bhangra Blast', 'Gully Energy', 'Desi Bass Drop', 'High Voltage Punjabi'],
    calm: ['Acoustic Chai', 'Lofi Bollywood', 'Morning Ragas', 'Peaceful Verandah'],
    melancholic: ['90s Nostalgia', 'Rainy Bombay Drives', 'Velvet Sufi', 'Wistful Evenings'],
    angry: ['Hardcore Desi Rap', 'Street Rebellion', 'Krantikari Beats', 'Red Line Flow'],
    nostalgic: ['Cassette Era Classic', 'Radio Ceylon Days', 'Retro Bollywood', 'School Day Echoes'],
    peaceful: ['Temple Bells', 'Himalayan Breeze', 'Ganga Ghat Mornings', 'Bansuri Calm'],
  };

  const names = nameMap[vibeData.mood] || nameMap.calm;
  return names[Math.floor(Math.random() * names.length)];
}

/**
 * Fallback description generator
 */
function generateFallbackDescription(vibeData) {
  const templates = {
    happy: [
      `A burst of pure joy, like dancing in the street during a neighborhood festival. ${vibeData.genres[0]} rhythms carrying the infectious energy of a grand celebration.`,
      `Sunlight filtering through the curtains, a hot cup of chai, and ${vibeData.genres[0]} melodies that make your soul smile. The perfect soundtrack for a good day.`
    ],
    sad: [
      `Heavy monsoon rain against the glass, each drop echoing with ${vibeData.genres[0]} tenderness. Music for feeling the depth of every memory.`,
      `Soft harmonium and quiet vocals wrapping around you like a warm shawl. Sometimes ${vibeData.genres[0]} understands your silence better than words.`
    ],
    energetic: [
      `Electric and unstoppable—${vibeData.genres[0]} beats colliding with an unyielding pulse. The kind of energy that turns every floor into a massive dance sequence.`,
      `Raw street energy distilled into rhythm. ${vibeData.genres[0]} pushing the absolute limits and setting the night on fire.`
    ],
    calm: [
      `The gentle stillness of an early morning in the courtyard. ${vibeData.genres[0]} textures floating gracefully, giving your thoughts room to breathe.`,
      `Cool and unhurried as dusk settling over the city. ${vibeData.genres[0]} tones smoothing out the chaos of the day.`
    ],
    melancholic: [
      `Twilight tinged with nostalgia. ${vibeData.genres[0]} frequencies sighing like the wind through empty streets, carrying stories of what used to be.`,
      `Bittersweet but profoundly beautiful, like a faded photograph of a childhood home. ${vibeData.genres[0]} echoing softly in empty rooms.`
    ],
    angry: [
      `Fierce and unapologetic intensity crashing through ${vibeData.genres[0]} rhythms. Music that demands to be heard, loud and clear.`,
      `Controlled chaos, a storm brewing in sound. ${vibeData.genres[0]} laying down the beats with surgical precision and heavy blows.`
    ],
    nostalgic: [
      `The warm crackle of an old tape deck. ${vibeData.genres[0]} playing softly from the past, wrapping you in memories of simpler times.`,
      `Like catching a familiar tune from a passing radio. ${vibeData.genres[0]} bringing back the scent of old bookstores and endless summer holidays.`
    ],
    peaceful: [
      `Gentle as the first light breaking over the horizon. ${vibeData.genres[0]} drifting quietly, carrying nothing but profound stillness and grace.`,
      `A deeply meditative exhale—${vibeData.genres[0]} serenity washing over you like the soothing flow of a quiet river at dawn.`
    ],
  };

  const options = templates[vibeData.mood] || templates.calm;
  const description = options[Math.floor(Math.random() * options.length)];
  const name = generateFallbackName(vibeData);

  return { name, description };
}
