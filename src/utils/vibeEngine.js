/**
 * Vibe Matching Engine
 * Scores seed vibes against user input and returns the best match.
 */
import { seedVibes } from '../data/seedVibes';

/**
 * Extract top genres and artists from user's favorite vibes
 */
function extractUserPreferences(userFavorites = []) {
  if (!userFavorites || userFavorites.length === 0) return { preferredGenres: [], preferredArtists: [] };

  const genreCounts = {};
  const artistCounts = {};

  userFavorites.forEach(vibe => {
    vibe.genres?.forEach(g => { genreCounts[g] = (genreCounts[g] || 0) + 1; });
    vibe.artists?.forEach(a => { artistCounts[a] = (artistCounts[a] || 0) + 1; });
  });

  const preferredGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0]);

  const preferredArtists = Object.entries(artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0]);

  return { preferredGenres, preferredArtists };
}

/**
 * Calculate how well a vibe matches user input
 */
function calculateMatchScore(vibe, input, preferences) {
  let score = 0;

  // Mood match (40% weight)
  if (vibe.primaryMood === input.mood) score += 40;
  else if (vibe.secondaryMoods?.includes(input.mood)) score += 20;

  // Activity match (30% weight)
  if (vibe.activities?.includes(input.activity)) score += 30;

  // Energy match (20% weight)
  const energyDiff = Math.abs(vibe.energyLevel - input.energy);
  score += Math.max(0, 20 - energyDiff * 5);

  // Time of day match (10% weight)
  if (vibe.timePreferences?.includes(input.timeOfDay)) score += 10;

  // Personalization Boosts
  if (preferences?.preferredGenres && vibe.genres) {
    const commonGenres = vibe.genres.filter(g => preferences.preferredGenres.includes(g));
    if (commonGenres.length > 0) score += 10; // Boost
  }

  if (preferences?.preferredArtists && vibe.artists) {
    const commonArtists = vibe.artists.filter(a => preferences.preferredArtists.includes(a));
    if (commonArtists.length > 0) score += 15; // Higher boost
  }

  return score;
}

/**
 * Blend two vibes together
 */
function blendVibes(vibe1, vibe2, input) {
  return {
    id: `blend_${Date.now()}`,
    genres: [...new Set([...vibe1.genres, ...vibe2.genres])].slice(0, 4),
    artists: [...new Set([...vibe1.artists, ...vibe2.artists])].slice(0, 6),
    playlistNames: [
      vibe1.playlistNames[0],
      vibe2.playlistNames[0],
    ].filter(Boolean),
    searchTerms: [
      ...(vibe1.searchTerms || []),
      ...(vibe2.searchTerms || []),
    ].slice(0, 4),
    primaryMood: input.mood,
    energyLevel: input.energy,
  };
}

/**
 * Apply energy-based labels
 */
function getEnergyLabel(energy) {
  const labels = {
    1: { tempoHint: 'slow', intensityHint: 'minimal' },
    2: { tempoHint: 'relaxed', intensityHint: 'gentle' },
    3: { tempoHint: 'moderate', intensityHint: 'balanced' },
    4: { tempoHint: 'upbeat', intensityHint: 'dynamic' },
    5: { tempoHint: 'fast', intensityHint: 'intense' },
  };
  return labels[energy] || labels[3];
}

/**
 * Main vibe generation function
 * @param {Object} input - { mood, activity, energy, timeOfDay }
 * @returns {Object} Best matching vibe with color palette
 */
export function generateVibe(input) {
  const { mood, activity, energy, timeOfDay, userFavorites } = input;

  const preferences = extractUserPreferences(userFavorites);

  // 1. Score all seed vibes
  const scored = seedVibes.map((vibe) => ({
    ...vibe,
    score: calculateMatchScore(vibe, input, preferences),
  }));

  // 2. Sort by score descending
  scored.sort((a, b) => b.score - a.score);

  // 3. Pick best match or blend top 2
  let baseVibe;
  if (scored[0].score > 60) {
    baseVibe = scored[0];
  } else if (scored.length > 1) {
    baseVibe = blendVibes(scored[0], scored[1], input);
  } else {
    baseVibe = scored[0];
  }

  // 4. Add energy labels
  const energyInfo = getEnergyLabel(energy);

  return {
    id: baseVibe.id || `vibe_${Date.now()}`,
    mood,
    activity,
    energy,
    timeOfDay,
    genres: baseVibe.genres,
    artists: baseVibe.artists,
    playlistNames: baseVibe.playlistNames,
    searchTerms: baseVibe.searchTerms || [],
    ...energyInfo,
    matchScore: scored[0].score,
    timestamp: new Date().toISOString(),
  };
}
