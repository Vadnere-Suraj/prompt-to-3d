import { type NextRequest, NextResponse } from "next/server"

// Sample 3D model URLs for demo/fallback mode
const SAMPLE_MODELS: Record<string, string> = {
  car: "/assets/3d/duck.glb",
  vehicle: "/assets/3d/duck.glb",
  truck: "/assets/3d/duck.glb",
  bike: "/assets/3d/duck.glb",
  motorcycle: "/assets/3d/duck.glb",
  dragon: "/assets/3d/duck.glb",
  dinosaur: "/assets/3d/duck.glb",
  robot: "/assets/3d/duck.glb",
  humanoid: "/assets/3d/duck.glb",
  character: "/assets/3d/duck.glb",
  animal: "/assets/3d/duck.glb",
  dog: "/assets/3d/duck.glb",
  cat: "/assets/3d/duck.glb",
  bird: "/assets/3d/duck.glb",
  duck: "/assets/3d/duck.glb",
  office: "/assets/3d/duck.glb",
  chair: "/assets/3d/duck.glb",
  furniture: "/assets/3d/duck.glb",
  default: "/assets/3d/duck.glb",
}

function getModelByKeyword(prompt: string): string {
  const promptLower = prompt.toLowerCase()

  for (const [keyword, model] of Object.entries(SAMPLE_MODELS)) {
    if (keyword !== "default" && promptLower.includes(keyword)) {
      return model
    }
  }

  return SAMPLE_MODELS.default
}

async function tryRealGeneration(prompt: string, quality: string, replicateApiKey: string) {
  try {
    console.log("[v0] Starting text-to-3D generation via FLUX + TripoSR...")
    console.log("[v0] Step 1: Generating image from text prompt...")

    // Step 1: Generate image from text using black-forest-labs/flux-schnell
    const imageResponse = await fetch("https://api.replicate.com/v1/models/black-forest-labs/flux-schnell/predictions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${replicateApiKey}`,
        "Content-Type": "application/json",
        "Prefer": "wait"
      },
      body: JSON.stringify({
        input: {
          prompt: prompt,
          num_outputs: 1,
          aspect_ratio: "1:1",
          output_format: "png",
          output_quality: 90
        }
      }),
    })

    if (!imageResponse.ok) {
      const errorData = await imageResponse.json()
      console.log("[v0] Image generation failed:", imageResponse.status, errorData)
      return null
    }

    const imageResult = await imageResponse.json()
    console.log("[v0] Image generation result:", imageResult.status)
    
    let imageUrl = null
    if (imageResult.output && Array.isArray(imageResult.output) && imageResult.output.length > 0) {
      imageUrl = imageResult.output[0]
    }

    if (!imageUrl) {
      console.log("[v0] Failed to get image URL from result")
      return null
    }

    console.log("[v0] Image generated successfully:", imageUrl)
    console.log("[v0] Step 2: Converting image to 3D model...")

    // Step 2: Convert image to 3D using stability-ai/triposr
    const modelResponse = await fetch("https://api.replicate.com/v1/models/stability-ai/triposr/predictions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${replicateApiKey}`,
        "Content-Type": "application/json",
        "Prefer": "wait"
      },
      body: JSON.stringify({
        input: {
          image_url: imageUrl,
          foreground_ratio: 0.85,
          mc_resolution: quality === "high" ? 256 : quality === "medium" ? 128 : 64
        }
      }),
    })

    if (!modelResponse.ok) {
      const errorData = await modelResponse.json()
      console.log("[v0] 3D conversion failed:", modelResponse.status, errorData)
      return null
    }

    const modelResult = await modelResponse.json()
    console.log("[v0] 3D conversion result:", modelResult.status)

    let modelUrl = null
    if (modelResult.output) {
      if (typeof modelResult.output === 'string') {
        modelUrl = modelResult.output
      } else if (modelResult.output.model) {
        modelUrl = modelResult.output.model
      }
    }

    if (!modelUrl) {
      console.log("[v0] Failed to get model URL from result")
      return null
    }

    console.log("[v0] ✅ 3D model generated successfully!")
    console.log("[v0] Model URL:", modelUrl)

    return {
      success: true,
      model_url: modelUrl,
      type: "3d_model",
      prompt,
      quality,
      generated_at: new Date().toISOString(),
      processing_time: "~30s",
      demo_mode: false,
    }
  } catch (error) {
    console.log("[v0] Real API error:", error)
    return null
  }
}

function generateDemoModel(prompt: string, quality: string) {
  const delay = quality === "low" ? 1000 : quality === "medium" ? 2000 : 3000

  const selectedModel = getModelByKeyword(prompt)

  return {
    success: true,
    model_url: selectedModel,
    type: "3d_model",
    prompt,
    quality,
    generated_at: new Date().toISOString(),
    processing_time: `${Math.round(delay / 1000)}s`,
    demo_mode: true,
  }
}

export async function POST(request: NextRequest) {
  try {
    const { prompt, quality } = await request.json()

    if (!prompt || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    if (!["low", "medium", "high"].includes(quality)) {
      return NextResponse.json({ error: "Invalid quality parameter" }, { status: 400 })
    }

    console.log("[v0] Received prompt:", prompt)
    console.log("[v0] Quality:", quality)

    const replicateApiKey = process.env.REPLICATE_API_TOKEN
    const forceDemo = process.env.USE_DEMO_3D === "true"

    if (replicateApiKey && !forceDemo) {
      console.log("[v0] Attempting real API with provided token...")
      const result = await tryRealGeneration(prompt, quality, replicateApiKey)

      if (result) {
        return NextResponse.json(result)
      }

      console.log("[v0] Real API failed, falling back to demo mode...")
    }

    // Fallback to demo mode
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))
    return NextResponse.json(generateDemoModel(prompt, quality))
  } catch (error) {
    console.error("[v0] Unexpected error:", error)

    // Even on error, return a demo model so the app keeps working
    return NextResponse.json(generateDemoModel("default model", "medium"), { status: 200 })
  }
}
