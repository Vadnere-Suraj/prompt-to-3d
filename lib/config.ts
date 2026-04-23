// Application configuration and constants

export const APP_CONFIG = {
  name: "ModelForge",
  description: "AI-powered 3D scene generation from text prompts",
  version: "1.0.0",

  // API Configuration
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "",
    timeout: 30000,
  },

  // Generation Settings
  generation: {
    maxPromptLength: 500,
    minPromptLength: 10,
    defaultQuality: "medium" as const,
    qualitySettings: {
      low: { steps: 20, estimatedTime: 30 },
      medium: { steps: 35, estimatedTime: 60 },
      high: { steps: 50, estimatedTime: 120 },
    },
  },

  // Export Settings
  export: {
    supportedFormats: ["glb", "gltf", "fbx"] as const,
    defaultFormat: "glb" as const,
    maxFileSize: 100 * 1024 * 1024, // 100MB
  },

  // Storage
  storage: {
    maxHistoryItems: 100,
    cacheKeyPrefix: "modelforge-",
  },

  // UI Settings
  ui: {
    sidebarWidth: 384,
    headerHeight: 64,
    footerHeight: 128,
  },
}

export type AppConfig = typeof APP_CONFIG

// Feature flags
export const FEATURES = {
  enableBatchExport: true,
  enableFavorites: true,
  enableSharing: false, // For future implementation
  enableCollaboration: false,
  enableTeams: false,
}
