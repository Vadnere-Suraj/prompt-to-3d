// Helper utilities for 3D model generation

export interface GenerationParams {
  prompt: string
  quality: "low" | "medium" | "high"
  style?: string
  material?: string
}

export interface GeneratedModel {
  url: string
  name: string
  prompt: string
  id: string
  format: "glb" | "gltf"
  fileSize?: number
  generatedAt: Date
}

/**
 * Get appropriate API provider based on environment
 */
export function getAvailableProvider(): "replicate" | "huggingface" | "mock" {
  if (process.env.REPLICATE_API_TOKEN) return "replicate"
  if (process.env.HUGGINGFACE_API_KEY) return "huggingface"
  return "mock"
}

/**
 * Estimate generation time based on quality
 */
export function estimateGenerationTime(quality: string): number {
  switch (quality) {
    case "high":
      return 120 // seconds
    case "medium":
      return 60
    case "low":
      return 30
    default:
      return 60
  }
}

/**
 * Convert 3D model between formats
 * In production, use three-gltf-exporter or babylon-serializers
 */
export async function convertModelFormat(
  modelUrl: string,
  fromFormat: "glb" | "gltf",
  toFormat: "glb" | "gltf" | "fbx",
): Promise<string> {
  // This would use server-side conversion
  // For now, return the original URL
  return modelUrl
}

/**
 * Validate model generation prompt
 */
export function validatePrompt(prompt: string): { valid: boolean; error?: string } {
  if (!prompt?.trim()) {
    return { valid: false, error: "Prompt cannot be empty" }
  }
  if (prompt.length > 500) {
    return { valid: false, error: "Prompt must be under 500 characters" }
  }
  return { valid: true }
}
