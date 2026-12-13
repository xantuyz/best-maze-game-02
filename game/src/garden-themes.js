// Twelve sunny garden courts. Difficulty rises by bees, gates and par time,
// while every court stays bright enough to read at a glance.
export const GARDEN_THEMES = [
  { name: "Dawn Meadow", sky: "#8fe3ff", path: "#fff3c4", pathAlt: "#ffeaa8", hedge: "#1f9d55", hedgeDark: "#14703c", flower: "#ff5d8f", accent: "#ffb703" },
  { name: "Tulip Court", sky: "#a5e8ff", path: "#fff0d6", pathAlt: "#ffe2b8", hedge: "#159947", hedgeDark: "#0d6e35", flower: "#ff3860", accent: "#ffd166" },
  { name: "Riverbend", sky: "#7fdcff", path: "#fef9c3", pathAlt: "#fde68a", hedge: "#0e9f6e", hedgeDark: "#087f5b", flower: "#f472b6", accent: "#38bdf8" },
  { name: "Sunpetal Terrace", sky: "#93e6ff", path: "#fff7cc", pathAlt: "#ffedb0", hedge: "#22a447", hedgeDark: "#15803d", flower: "#fb7185", accent: "#f59e0b" },
  { name: "Butterfly Rows", sky: "#a7f3d0", path: "#fffbeb", pathAlt: "#fef3c7", hedge: "#16a34a", hedgeDark: "#166534", flower: "#a855f7", accent: "#f97316" },
  { name: "Coral Garden", sky: "#bae6fd", path: "#ffedd5", pathAlt: "#fed7aa", hedge: "#059669", hedgeDark: "#065f46", flower: "#fb923c", accent: "#e11d48" },
  { name: "Rainbow Steps", sky: "#c4b5fd", path: "#fef9c3", pathAlt: "#fde68a", hedge: "#15803d", hedgeDark: "#14532d", flower: "#38bdf8", accent: "#ec4899" },
  { name: "Golden Orchard", sky: "#fde68a", path: "#fff7ed", pathAlt: "#ffedd5", hedge: "#65a30d", hedgeDark: "#3f6212", flower: "#f43f5e", accent: "#d97706" },
  { name: "Beehive Hollow", sky: "#fef08a", path: "#fffbeb", pathAlt: "#fef3c7", hedge: "#4d7c0f", hedgeDark: "#365314", flower: "#facc15", accent: "#b45309" },
  { name: "Cloudberry Maze", sky: "#bfdbfe", path: "#eff6ff", pathAlt: "#dbeafe", hedge: "#0f766e", hedgeDark: "#134e4a", flower: "#818cf8", accent: "#06b6d4" },
  { name: "Festival Garden", sky: "#fbcfe8", path: "#fff7ed", pathAlt: "#ffe4e6", hedge: "#16a34a", hedgeDark: "#14532d", flower: "#f59e0b", accent: "#db2777" },
  { name: "Sun Crown Court", sky: "#fde68a", path: "#fffbeb", pathAlt: "#fef3c7", hedge: "#15803d", hedgeDark: "#052e16", flower: "#ef4444", accent: "#f59e0b" },
];

export function themeForLevel(level) {
  return GARDEN_THEMES[Math.min(level - 1, GARDEN_THEMES.length - 1)];
}

export function levelRecipe(level) {
  return {
    bees: Math.min(2 + Math.floor(level / 2), 7),
    gates: level < 3 ? 1 : level < 8 ? 2 : 3,
    petals: 8 + level,
    portals: level >= 4,
    parSeconds: Math.max(38, 62 - level * 2),
    beeSpeed: 1.55 + level * 0.13,
  };
}
