/**
 * Color Palette Generator
 * Maps mood + energy + time to dynamic HSL color palettes.
 */
import { moods } from '../data/moods';

/**
 * Get lightness based on energy and time of day
 */
function calculateLightness(energy, timeOfDay) {
  let base = 40;
  // Energy adjusts brightness
  base += (energy - 3) * 4;
  // Time of day adjusts
  const timeAdjust = {
    morning: 8,
    afternoon: 5,
    evening: -2,
    night: -8,
  };
  base += timeAdjust[timeOfDay] || 0;
  return Math.max(20, Math.min(65, base));
}

/**
 * Generate a full color palette from mood/energy/time
 */
export function generateColorPalette(mood, energy, timeOfDay) {
  const moodData = moods.find((m) => m.id === mood);
  const hue = moodData?.hue ?? 260;
  const saturation = moodData?.saturation ?? 50;
  const lightness = calculateLightness(energy, timeOfDay);

  const primary = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  const secondary = `hsl(${(hue + 30) % 360}, ${Math.max(20, saturation - 10)}%, ${Math.min(80, lightness + 10)}%)`;
  const accent = `hsl(${(hue + 60) % 360}, ${Math.min(100, saturation + 10)}%, ${Math.min(85, lightness + 20)}%)`;
  const gradient = `linear-gradient(135deg, hsl(${hue}, ${saturation}%, ${lightness}%), hsl(${(hue + 45) % 360}, ${saturation}%, ${Math.min(75, lightness + 15)}%))`;

  return {
    primary,
    secondary,
    accent,
    gradient,
    hue,
    saturation,
    lightness,
    // For CSS variables
    cssVars: {
      '--vibe-hue': hue,
      '--vibe-saturation': `${saturation}%`,
      '--vibe-lightness': `${lightness}%`,
    },
  };
}
