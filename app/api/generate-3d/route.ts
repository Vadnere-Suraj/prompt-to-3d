import { type NextRequest, NextResponse } from "next/server"

// Enhanced mapping with local models and intelligent prompt matching
const LOCAL_MODELS: Record<string, string[]> = {
  // City & Urban
  city: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  urban: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  town: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  downtown: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  cityscape: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  skyline: ["/assets/3d/city.glb", "/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  skyscraper: ["/assets/3d/city.glb", "/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  building: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  street: ["/assets/3d/city.glb", "/assets/3d/market_city.glb", "/assets/3d/street_rat_4k.gltf/street_rat_4k.gltf"],
  rat: ["/assets/3d/street_rat_4k.gltf/street_rat_4k.gltf"],
  "street rat": ["/assets/3d/street_rat_4k.gltf/street_rat_4k.gltf"],
  intersection: ["/assets/3d/city.glb", "/assets/3d/sanfrancisco/SanFrancisco_City.glb"],
  neighborhood: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  metropolis: ["/assets/3d/city.glb", "/assets/3d/market_city.glb", "/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  "night city": ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  cyberpunk: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  apartment: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  architecture: ["/assets/3d/city.glb", "/assets/3d/market_city.glb"],
  
  manhattan: ["/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  "new york": ["/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  nyc: ["/assets/3d/manhattan/NewYork-City-Manhattan.glb"],
  "san francisco": ["/assets/3d/sanfrancisco/SanFrancisco_City.glb"],
  "san franciso": ["/assets/3d/sanfrancisco/SanFrancisco_City.glb"],
  sf: ["/assets/3d/sanfrancisco/SanFrancisco_City.glb"],
  "san fran": ["/assets/3d/sanfrancisco/SanFrancisco_City.glb"],
  
  // Market & Slums & Villages
  market: ["/assets/3d/market_city.glb"],
  bazaar: ["/assets/3d/market_city.glb"],
  alley: ["/assets/3d/market_city.glb"],
  slum: ["/assets/3d/market_city.glb"],
  shop: ["/assets/3d/market_city.glb"],
  store: ["/assets/3d/market_city.glb"],
  village: ["/assets/3d/market_city.glb", "/assets/3d/city2.glb", "/assets/3d/street_rat_4k.gltf/street_rat_4k.gltf"],
  villages: ["/assets/3d/market_city.glb", "/assets/3d/city2.glb", "/assets/3d/street_rat_4k.gltf/street_rat_4k.gltf"],

  // Nature & Landscapes
  mountain: ["/assets/3d/namaqualand_boulder_02_4k.gltf/namaqualand_boulder_02_4k.gltf"],
  mountains: ["/assets/3d/namaqualand_boulder_02_4k.gltf/namaqualand_boulder_02_4k.gltf"],
  hill: ["/assets/3d/namaqualand_boulder_02_4k.gltf/namaqualand_boulder_02_4k.gltf"],
  river: ["/assets/3d/river.glb"],
  waterfall: ["/assets/3d/river.glb"],
  lake: ["/assets/3d/river.glb"],
  nature: ["/assets/3d/namaqualand_boulder_02_4k.gltf/namaqualand_boulder_02_4k.gltf", "/assets/3d/river.glb", "/assets/3d/fox.glb"],
  
  // Vehicles & Transportation
  supercar: ["/assets/3d/supercar.glb"],
  ferrari: ["/assets/3d/supercar.glb"],
  lambo: ["/assets/3d/supercar.glb"],
  lamborghini: ["/assets/3d/supercar.glb"],
  porsche: ["/assets/3d/supercar.glb"],
  sportscar: ["/assets/3d/supercar.glb"],
  "sports car": ["/assets/3d/supercar.glb"],
  racing: ["/assets/3d/supercar.glb"],
  racer: ["/assets/3d/supercar.glb"],
  car: ["/assets/3d/car.glb", "/assets/3d/supercar.glb"],
  vehicle: ["/assets/3d/car.glb", "/assets/3d/supercar.glb"],
  truck: ["/assets/3d/car.glb"],
  automobile: ["/assets/3d/car.glb", "/assets/3d/supercar.glb"],
  transport: ["/assets/3d/car.glb"],
  driving: ["/assets/3d/car.glb", "/assets/3d/supercar.glb"],
  
  // Space & Sci-fi
  spaceship: ["/assets/3d/spaceship.glb"],
  spacecraft: ["/assets/3d/spaceship.glb"],
  rocket: ["/assets/3d/spaceship.glb"],
  ship: ["/assets/3d/spaceship.glb"],
  ufo: ["/assets/3d/spaceship.glb"],
  space: ["/assets/3d/spaceship.glb"],
  buggy: ["/assets/3d/spaceship.glb"],
  alien: ["/assets/3d/spaceship.glb"],
  
  // Technology & Robots
  robot: ["/assets/3d/robot.glb", "/assets/3d/brain.glb"],
  android: ["/assets/3d/robot.glb"],
  bot: ["/assets/3d/robot.glb"],
  machine: ["/assets/3d/robot.glb"],
  ai: ["/assets/3d/robot.glb", "/assets/3d/brain.glb"],
  brain: ["/assets/3d/brain.glb"],
  mind: ["/assets/3d/brain.glb"],
  neural: ["/assets/3d/brain.glb"],
  intelligence: ["/assets/3d/brain.glb"],
  
  // Armor & Military
  helmet: ["/assets/3d/helmet.glb"],
  armor: ["/assets/3d/helmet.glb"],
  military: ["/assets/3d/helmet.glb"],
  soldier: ["/assets/3d/helmet.glb"],
  warrior: ["/assets/3d/helmet.glb"],
  protection: ["/assets/3d/helmet.glb"],
  
  // Animals
  fox: ["/assets/3d/fox.glb"],
  wolf: ["/assets/3d/fox.glb"],
  dog: ["/assets/3d/fox.glb"],
  canine: ["/assets/3d/fox.glb"],
  
  fish: ["/assets/3d/barramundi_fish.glb"],
  barramundi: ["/assets/3d/barramundi_fish.glb"],
  sea: ["/assets/3d/barramundi_fish.glb"],
  ocean: ["/assets/3d/barramundi_fish.glb"],
  aquatic: ["/assets/3d/barramundi_fish.glb"],
  marine: ["/assets/3d/barramundi_fish.glb"],
  
  duck: ["/assets/3d/duck.glb"],
  bird: ["/assets/3d/duck.glb"],
  fowl: ["/assets/3d/duck.glb"],
  
  // Food & Consumables
  avocado: ["/assets/3d/avocado.glb"],
  food: ["/assets/3d/avocado.glb", "/assets/3d/water_bottle.glb"],
  fruit: ["/assets/3d/avocado.glb"],
  vegetable: ["/assets/3d/avocado.glb"],
  produce: ["/assets/3d/avocado.glb"],
  
  water: ["/assets/3d/water_bottle.glb"],
  bottle: ["/assets/3d/water_bottle.glb"],
  drink: ["/assets/3d/water_bottle.glb"],
  drinks: ["/assets/3d/water_bottle.glb"],
  coldrinks: ["/assets/3d/water_bottle.glb"],
  soda: ["/assets/3d/water_bottle.glb"],
  beverage: ["/assets/3d/water_bottle.glb"],
  container: ["/assets/3d/water_bottle.glb"],
  
  // Audio & Music
  music: ["/assets/3d/boom_box.glb"],
  "music player": ["/assets/3d/boom_box.glb"],
  player: ["/assets/3d/boom_box.glb"],
  boombox: ["/assets/3d/boom_box.glb"],
  radio: ["/assets/3d/boom_box.glb"],
  stereo: ["/assets/3d/boom_box.glb"],
  audio: ["/assets/3d/boom_box.glb"],
  speaker: ["/assets/3d/boom_box.glb"],
  sound: ["/assets/3d/boom_box.glb"],
  
  // Furniture
  chair: ["/assets/3d/SheenChair.glb"],
  furniture: ["/assets/3d/SheenChair.glb"],
  seat: ["/assets/3d/SheenChair.glb"],
  
  // Fashion & Clothing
  corset: ["/assets/3d/corset.glb"],
  clothing: ["/assets/3d/corset.glb"],
  fashion: ["/assets/3d/corset.glb"],
  dress: ["/assets/3d/corset.glb"],
  outfit: ["/assets/3d/corset.glb"],
  apparel: ["/assets/3d/corset.glb"],
  
  // Characters & People
  person: ["/assets/3d/cesium_man.glb"],
  human: ["/assets/3d/cesium_man.glb"],
  man: ["/assets/3d/cesium_man.glb"],
  character: ["/assets/3d/cesium_man.glb"],
  avatar: ["/assets/3d/cesium_man.glb"],
  figure: ["/assets/3d/cesium_man.glb"],
  
  // Shapes & Geometry
  cube: ["/assets/3d/cube.glb", "/assets/3d/box_textured.glb", "/assets/3d/animated_cube.glb"],
  box: ["/assets/3d/cube.glb", "/assets/3d/box_textured.glb", "/assets/3d/box_animated.glb"],
  square: ["/assets/3d/cube.glb"],
  block: ["/assets/3d/cube.glb", "/assets/3d/box_textured.glb"],
  
  sphere: ["/assets/3d/metal_spheres.glb"],
  ball: ["/assets/3d/metal_spheres.glb"],
  orb: ["/assets/3d/metal_spheres.glb"],
  globe: ["/assets/3d/metal_spheres.glb"],
  round: ["/assets/3d/metal_spheres.glb"],
  
  // Materials & Textures
  metal: ["/assets/3d/metal_spheres.glb"],
  metallic: ["/assets/3d/metal_spheres.glb"],
  shiny: ["/assets/3d/metal_spheres.glb"],
  chrome: ["/assets/3d/metal_spheres.glb"],
  steel: ["/assets/3d/metal_spheres.glb"],
  
  // Photography & Tech
  camera: ["/assets/3d/camera.glb"],
  photography: ["/assets/3d/camera.glb"],
  photo: ["/assets/3d/camera.glb"],
  lens: ["/assets/3d/camera.glb"],
  vintage: ["/assets/3d/camera.glb"],
  antique: ["/assets/3d/camera.glb"],
  
  // Lighting & Illumination
  lantern: ["/assets/3d/lantern.glb"],
  light: ["/assets/3d/lantern.glb"],
  lamp: ["/assets/3d/lantern.glb"],
  torch: ["/assets/3d/lantern.glb"],
  illumination: ["/assets/3d/lantern.glb"],
  glow: ["/assets/3d/lantern.glb"],
  
  // Fantasy & Mystical
  dragon: ["/assets/3d/fox.glb", "/assets/3d/lantern.glb"],
  monster: ["/assets/3d/fox.glb"],
  creature: ["/assets/3d/fox.glb", "/assets/3d/barramundi_fish.glb"],
  beast: ["/assets/3d/fox.glb"],
  mythical: ["/assets/3d/lantern.glb", "/assets/3d/fox.glb"],
  fantasy: ["/assets/3d/lantern.glb", "/assets/3d/fox.glb"],
  castle: ["/assets/3d/city.glb"],
  palace: ["/assets/3d/city.glb"],
  pyramid: ["/assets/3d/city.glb"],
  
  // Animation & Movement
  animated: ["/assets/3d/box_animated.glb", "/assets/3d/animated_cube.glb"],
  moving: ["/assets/3d/box_animated.glb", "/assets/3d/animated_cube.glb"],
  animation: ["/assets/3d/box_animated.glb", "/assets/3d/animated_cube.glb"],
  
  // Test & Technical Models
  test: ["/assets/3d/alpha_blend_test.glb", "/assets/3d/normal_test.glb"],
  alpha: ["/assets/3d/alpha_blend_test.glb"],
  normal: ["/assets/3d/normal_test.glb"],
  technical: ["/assets/3d/alpha_blend_test.glb", "/assets/3d/normal_test.glb"],
  
  // Default fallbacks - mix of interesting models
  default: [
    "/assets/3d/supercar.glb",
    "/assets/3d/market_city.glb",
    "/assets/3d/city.glb",
    "/assets/3d/car.glb",
    "/assets/3d/robot.glb", 
    "/assets/3d/spaceship.glb",
    "/assets/3d/helmet.glb",
    "/assets/3d/fox.glb",
    "/assets/3d/avocado.glb",
    "/assets/3d/boom_box.glb",
    "/assets/3d/cesium_man.glb",
    "/assets/3d/metal_spheres.glb",
    "/assets/3d/lantern.glb"
  ]
}

// External models for variety (these work without API keys)
const EXTERNAL_MODELS: Record<string, string[]> = {
  car: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb",
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Buggy/glTF-Binary/Buggy.glb"
  ],
  robot: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BrainStem/glTF-Binary/BrainStem.glb"
  ],
  character: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMan/glTF-Binary/CesiumMan.glb"
  ],
  box: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Box/glTF-Binary/Box.glb",
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/BoxTextured/glTF-Binary/BoxTextured.glb"
  ],
  helmet: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb"
  ],
  camera: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/AntiqueCamera/glTF-Binary/AntiqueCamera.glb"
  ],
  lantern: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Lantern/glTF-Binary/Lantern.glb"
  ],
  bottle: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb"
  ],
  duck: [
    "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb"
  ],
  village: [
    "https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/LittlestTokyo.glb"
  ],
  coldrinks: [
     "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/WaterBottle/glTF-Binary/WaterBottle.glb"
  ]
}

function getModelByPrompt(prompt: string, useLocal: boolean = true): string {
  const promptLower = prompt.toLowerCase()
  const MODEL_LIBRARY = useLocal ? LOCAL_MODELS : EXTERNAL_MODELS
  
  // Try to find a matching keyword in the prompt
  for (const [keyword, models] of Object.entries(MODEL_LIBRARY)) {
    if (keyword !== "default" && promptLower.includes(keyword)) {
      // Return a random model from the array for variety
      return models[Math.floor(Math.random() * models.length)]
    }
  }
  
  // If no match, return a random default model
  if (useLocal && LOCAL_MODELS.default) {
    return LOCAL_MODELS.default[Math.floor(Math.random() * LOCAL_MODELS.default.length)]
  }
  
  // Final fallback - return car model
  return useLocal ? "/assets/3d/car.glb" : "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/CesiumMilkTruck/glTF-Binary/CesiumMilkTruck.glb"
}

async function tryHuggingFaceGeneration(prompt: string, quality: string, apiKey: string) {
  try {
    console.log("[HF] Attempting HuggingFace text-to-3D generation...")
    
    // HuggingFace API for 3D generation using shap-e model
    const response = await fetch(
      "https://api-inference.huggingface.co/models/openai/shap-e",
      {
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: prompt,
          options: {
            wait_for_model: true,
          },
        }),
      }
    )

    if (!response.ok) {
      console.log("[HF] API failed:", response.status)
      return null
    }

    const result = await response.blob()
    // Convert blob to URL (in production, you'd upload this to cloud storage)
    const url = URL.createObjectURL(result)
    
    return {
      success: true,
      model_url: url,
      type: "3d_model",
      prompt,
      quality,
      generated_at: new Date().toISOString(),
      processing_time: "~15s",
      demo_mode: false,
    }
  } catch (error) {
    console.log("[HF] Error:", error)
    return null
  }
}

async function tryReplicateGeneration(prompt: string, quality: string, apiKey: string) {
  try {
    console.log("[Replicate] Attempting generation...")
    
    // Use a simpler, cheaper model that works with free tier
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: "3413d7037bfd48fcb2ae7a9cd4c8a643aab9ac456ba574a9df06c1301e1c8399", // openai/point-e
        input: {
          prompt: prompt,
          grid_size: quality === "high" ? 128 : quality === "medium" ? 64 : 32,
        },
      }),
    })

    if (!response.ok) {
      console.log("[Replicate] Failed:", response.status)
      return null
    }

    const prediction = await response.json()
    
    // Poll for result
    let result = null
    let attempts = 0
    const maxAttempts = 60
    
    while (attempts < maxAttempts && !result) {
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const statusResponse = await fetch(
        `https://api.replicate.com/v1/predictions/${prediction.id}`,
        {
          headers: {
            Authorization: `Token ${apiKey}`,
          },
        }
      )
      
      if (statusResponse.ok) {
        const status = await statusResponse.json()
        if (status.status === "succeeded" && status.output) {
          result = status.output
        } else if (status.status === "failed") {
          break
        }
      }
      attempts++
    }
    
    if (!result) return null
    
    return {
      success: true,
      model_url: result,
      type: "3d_model",
      prompt,
      quality,
      generated_at: new Date().toISOString(),
      processing_time: `${attempts}s`,
      demo_mode: false,
    }
  } catch (error) {
    console.log("[Replicate] Error:", error)
    return null
  }
}

function generateHighQualityDemoModel(prompt: string, quality: string) {
  // Use local models first, fall back to external if needed
  const modelUrl = getModelByPrompt(prompt, true)
  
  return {
    success: true,
    model_url: modelUrl,
    type: "3d_model",
    prompt,
    quality,
    generated_at: new Date().toISOString(),
    processing_time: "2s",
    demo_mode: true,
    message: "Using intelligent model selection based on your prompt"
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

    console.log("[API] Received prompt:", prompt)
    console.log("[API] Quality:", quality)

    // Try multiple providers in order
    const replicateKey = process.env.REPLICATE_API_TOKEN
    const huggingfaceKey = process.env.HUGGINGFACE_API_KEY
    const forceDemo = process.env.USE_DEMO_3D === "true"

    if (!forceDemo) {
      // Try Replicate first (if key exists and has credits)
      if (replicateKey) {
        const result = await tryReplicateGeneration(prompt, quality, replicateKey)
        if (result) {
          return NextResponse.json(result)
        }
      }

      // Try HuggingFace as fallback
      if (huggingfaceKey) {
        const result = await tryHuggingFaceGeneration(prompt, quality, huggingfaceKey)
        if (result) {
          return NextResponse.json(result)
        }
      }
    }

    // Use high-quality demo models as final fallback
    console.log("[API] Using high-quality sample models...")
    await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate processing
    return NextResponse.json(generateHighQualityDemoModel(prompt, quality))
    
  } catch (error) {
    console.error("[API] Unexpected error:", error)
    return NextResponse.json(
      generateHighQualityDemoModel("default model", "medium"),
      { status: 200 }
    )
  }
}
