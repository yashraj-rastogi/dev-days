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
    model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
  }
  return model;
}

// In-memory cache for descriptions
const descriptionCache = new Map();

/**
 * Generate a poetic vibe description using Gemini
 */
export async function generateVibeDescription(vibeData) {
  const cacheKey = `${vibeData.mood}_${vibeData.activity}_${vibeData.energy}_${vibeData.timeOfDay}`;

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
    const prompt = `You are a poetic music curator. Generate a beautiful, evocative response for a music vibe with these characteristics:

Mood: ${vibeData.mood}
Activity: ${vibeData.activity}
Energy Level: ${vibeData.energy}/5
Time of Day: ${vibeData.timeOfDay}
Genres: ${vibeData.genres.join(', ')}
Artists similar to: ${vibeData.artists.join(', ')}

Respond in this exact JSON format (no markdown, no code blocks, just raw JSON):
{
  "name": "A creative 2-4 word vibe name (like 'Velvet Melancholy' or 'Neon Sunrise Rush')",
  "description": "A poetic 2-3 sentence description using sensory language — sound, texture, color. Make it feel personal and intimate. No clichés."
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
    happy: ['Golden Hour Glow', 'Sunshine Overflow', 'Bright Side Anthem', 'Joy Frequency'],
    sad: ['Midnight Blue Hour', 'Gentle Rainfall', 'Quiet Longing', 'Fading Polaroids'],
    energetic: ['Neon Surge Rush', 'Electric Pulse', 'Ignition Point', 'Full Throttle'],
    calm: ['Still Water Ripples', 'Driftwood Morning', 'Quiet Focus', 'Soft Landing'],
    melancholic: ['Velvet Melancholy', 'Autumn Window', 'Lavender Haze', 'Memory Lane'],
    angry: ['Storm Front', 'Broken Static', 'Voltage Spike', 'Red Line'],
    nostalgic: ['Faded Photograph', 'Sunset Rewind', 'Vinyl Crackle', 'Yesterday Avenue'],
    peaceful: ['Morning Dew Path', 'Forest Canopy', 'Gentle Tide', 'Cloud Meadow'],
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
      `Sunbeams streaming through open windows, carrying melodies that taste like warm honey. ${vibeData.genres[0]} textures weave through the air, turning ordinary moments into small celebrations.`,
      `A burst of color in sound form — ${vibeData.genres[0]} rhythms dancing alongside ${vibeData.genres[1] || 'pop'} shimmer. The kind of music that makes you smile without knowing why.`,
    ],
    sad: [
      `Rain tracing slow paths down glass, each drop a note of ${vibeData.genres[0]} tenderness. This is music for feeling deeply — for letting the ache be beautiful.`,
      `Soft piano keys and ${vibeData.genres[0]} whispers wrapping around you like a worn blanket on a cold night. Sometimes sadness sounds like coming home.`,
    ],
    energetic: [
      `Electricity in the air — ${vibeData.genres[0]} beats colliding with ${vibeData.genres[1] || 'rock'} intensity. Your pulse syncs to the rhythm, and suddenly everything feels possible.`,
      `Raw energy distilled into sound. ${vibeData.genres[0]} fury meets relentless momentum, the kind that turns every surface into a drum.`,
    ],
    calm: [
      `The sound of still water reflecting sky. ${vibeData.genres[0]} textures float weightlessly, creating a space where thoughts can breathe and time moves gently.`,
      `Cool and unhurried, like morning mist over a lake. ${vibeData.genres[0]} tones settle into your bones, smoothing every edge.`,
    ],
    melancholic: [
      `Purple twilight dissolving into ${vibeData.genres[0]} frequencies — each note carrying the weight of beautiful things that once were. Bittersweet, but achingly lovely.`,
      `Shadows and light intertwined in ${vibeData.genres[0]} tapestries. There's a quiet nobility in this melancholy, like autumn leaves falling in slow motion.`,
    ],
    angry: [
      `White-hot intensity channeled through ${vibeData.genres[0]} distortion. This music doesn't ask for permission — it kicks the door down and demands to be heard.`,
      `Controlled chaos — ${vibeData.genres[0]} aggression with surgical precision. Every beat hits like lightning finding ground.`,
    ],
    nostalgic: [
      `The sound of sun-faded memories — ${vibeData.genres[0]} warmth filtering through time like light through amber. Familiar yet unreachable, exactly where beauty lives.`,
      `Dusty vinyl warmth and ${vibeData.genres[0]} echoes from another era. This music smells like old bookstores and tastes like childhood summers.`,
    ],
    peaceful: [
      `Gentle as morning light on closed eyelids. ${vibeData.genres[0]} harmonies drift like dandelion seeds, carrying nothing but stillness and soft wonder.`,
      `The sonic equivalent of a deep exhale — ${vibeData.genres[0]} serenity spreading through you like warmth from a cup held between both hands.`,
    ],
  };

  const options = templates[vibeData.mood] || templates.calm;
  const description = options[Math.floor(Math.random() * options.length)];
  const name = generateFallbackName(vibeData);

  return { name, description };
}
