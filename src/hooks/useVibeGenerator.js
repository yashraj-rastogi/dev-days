import { useState, useCallback } from 'react';
import { generateVibe } from '../utils/vibeEngine';
import { generateColorPalette } from '../utils/colorGenerator';
import { generateVibeDescription } from '../services/aiService';

/**
 * Custom hook that orchestrates the full vibe generation pipeline:
 * 1. Match seed vibes with vibeEngine
 * 2. Generate color palette
 * 3. Get AI description (with fallback)
 * 4. Return enriched vibe object
 */
export function useVibeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentVibe, setCurrentVibe] = useState(null);
  const [error, setError] = useState(null);

  const generate = useCallback(async (input) => {
    setIsGenerating(true);
    setError(null);

    try {
      // 1. Get base vibe from the matching engine
      const baseVibe = generateVibe(input);

      // 2. Generate color palette
      const colors = generateColorPalette(input.mood, input.energy, input.timeOfDay);

      // 3. Get AI-generated name + description
      const aiResult = await generateVibeDescription(baseVibe, input.language, input.userFavorites);

      // 4. Compose the final vibe object
      const fullVibe = {
        ...baseVibe,
        name: aiResult.name,
        description: aiResult.description,
        colors,
        id: `vibe_${Date.now()}`,
        timestamp: new Date().toISOString(),
      };

      setCurrentVibe(fullVibe);
      return fullVibe;
    } catch (err) {
      console.error('Vibe generation error:', err);
      setError('Something went wrong. Please try again.');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  return { generate, currentVibe, isGenerating, error, setCurrentVibe };
}
