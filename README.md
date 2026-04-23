# ModelForge - AI-Powered 3D Scene Generator

A production-ready web application for generating 3D models from text prompts, with export capabilities for game engines.

## Features

### Core Generation
- **Text-to-3D**: Generate 3D models from natural language prompts
- **Quality Tiers**: Low (fast), Medium (balanced), High (quality) generation modes
- **Real-time Viewer**: Interactive 3D scene with orbit controls
- **Professional Lighting**: Multi-point lighting system with studio presets

### Export & Compatibility
- **Multi-Format Export**: GLB, GLTF, FBX formats
- **Game Engine Ready**: Direct support for Unity and Unreal Engine
- **Batch Export**: Export multiple models at once
- **Format Conversion**: Automatic format conversion on export

### Asset Management
- **History Tracking**: Automatic history of all generations
- **Favorites System**: Mark models as favorites for quick access
- **Advanced Library**: Search, sort, and filter generated models
- **Prompt Memory**: Store and reuse successful prompts

### Professional UI
- **Dark Mode**: Optimized for long work sessions
- **Responsive Design**: Works on desktop (full features) and tablet
- **Performance**: Optimized rendering and caching
- **Accessibility**: Semantic HTML and ARIA labels

## Technical Stack

- **Framework**: Next.js 16+ with App Router
- **3D Rendering**: React Three Fiber + Three.js
- **Styling**: Tailwind CSS v4 with semantic design tokens
- **UI Components**: shadcn/ui (customized)
- **State Management**: React hooks + localStorage
- **AI Integration**: Replicate API or HuggingFace Inference

## Getting Started

### Installation

\`\`\`bash
# Using shadcn CLI (recommended)
npx shadcn-cli@latest init

# Or clone and install manually
npm install
npm run dev
\`\`\`

### Environment Variables

Create a `.env.local` file:

\`\`\`env
# Choose one AI provider
REPLICATE_API_TOKEN=your_replicate_token
# OR
HUGGINGFACE_API_KEY=your_huggingface_key

# Optional: Cloud storage for models
NEXT_PUBLIC_BLOB_URL=your_blob_storage_url
\`\`\`

### AI Provider Setup

#### Replicate (Recommended)
1. Sign up at [replicate.com](https://replicate.com)
2. Get your API token from settings
3. Add to environment variables
4. Uses TripoSR model for text-to-3D

#### HuggingFace
1. Sign up at [huggingface.co](https://huggingface.co)
2. Create API token from settings
3. Add to environment variables
4. Uses available text-to-3D models

## Project Structure

\`\`\`
app/
├── api/
│   ├── generate-3d/      # 3D generation endpoint
│   ├── export-model/     # Format conversion & download
│   └── check-status/     # Async generation polling
├── page.tsx              # Main application
└── layout.tsx            # Root layout

components/
├── generation-panel.tsx  # Prompt input & settings
├── viewer-panel.tsx      # 3D viewer & export
├── scene.tsx             # React Three Fiber scene
├── history-panel.tsx     # Recent models bar
├── library-view.tsx      # Full library modal
├── export-modal.tsx      # Export dialog
└── ui/                   # Shadcn components

lib/
├── 3d-generation.ts      # Generation utilities
├── model-storage.ts      # Storage helpers
└── config.ts             # App configuration
\`\`\`

## API Endpoints

### POST /api/generate-3d
Generate a 3D model from a text prompt.

Request:
\`\`\`json
{
  "prompt": "Futuristic spaceship with glowing engines",
  "quality": "medium"
}
\`\`\`

Response:
\`\`\`json
{
  "success": true,
  "model_url": "/models/generated-123.glb",
  "prompt": "Futuristic spaceship...",
  "quality": "medium"
}
\`\`\`

### POST /api/export-model
Export a model in the requested format.

Request:
\`\`\`json
{
  "modelUrl": "/models/model.glb",
  "format": "fbx",
  "filename": "my-model.fbx"
}
\`\`\`

## Export Formats

| Format | Size | Game Engines | Best For |
|--------|------|--------------|----------|
| **GLB** | Small | Unity, Unreal | Web, engines with compression |
| **GLTF** | Large | All | Web standard, maximum compatibility |
| **FBX** | Medium | Unity, Unreal | Game development, rigging support |

## Performance Optimization

- **Model Caching**: Generated models cached in localStorage
- **Lazy Loading**: Components loaded on demand
- **Memoization**: React optimizations for expensive renders
- **WebGL**: Hardware-accelerated 3D rendering
- **Progressive Enhancement**: Works without JavaScript as fallback

## Future Enhancements

- [ ] Model sharing and collaboration
- [ ] Advanced material editor
- [ ] Animation timeline editor
- [ ] Real-time multiplayer editing
- [ ] Cloud model storage
- [ ] API for batch processing
- [ ] CLI tool for automation

## Troubleshooting

### Models not generating
- Check API keys are set correctly
- Verify network connection
- Try shorter, more specific prompts
- Check API provider rate limits

### Export fails
- Ensure model loads in viewer first
- Try different export format
- Clear browser cache and retry
- Check file size limits

### Performance issues
- Reduce model complexity (low quality)
- Clear history to free up storage
- Restart browser or clear cache
- Check system GPU availability

## Contributing

Contributions welcome! Please ensure:
- Code follows eslint config
- Components are properly typed
- New features include documentation
- Performance impact is considered

## License

MIT License - See LICENSE file for details

## Support

- Email: support@modelforge.dev
- GitHub: [modelforge](https://github.com/example/modelforge)
- Documentation: [docs.modelforge.dev](https://docs.modelforge.dev)
\`\`\`

```json file="" isHidden
