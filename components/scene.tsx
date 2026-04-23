"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  OrbitControls,
  PerspectiveCamera,
  useGLTF,
  Grid,
  GizmoHelper,
  GizmoViewport,
  Environment,
  Bounds,
} from "@react-three/drei"
import { Suspense, useRef, useState, useLayoutEffect, useEffect } from "react"
import * as THREE from "three"

interface SceneProps {
  modelUrl: string
  radiusVersion?: number
}

function getDesiredRadius(): number {
  if (typeof window !== "undefined") {
    const v = Number(localStorage.getItem("modelforge-default-radius") || "")
    if (Number.isFinite(v) && v > 0) return v
  }
  const envV = Number(process.env.NEXT_PUBLIC_MODEL_DESIRED_RADIUS as any)
  return Number.isFinite(envV) && envV > 0 ? envV : 3
}

function Model({ url, radiusVersion = 0 }: { url: string; radiusVersion?: number }) {
  const groupRef = useRef<THREE.Group>(null)
  const [loadError, setLoadError] = useState(false)
  const gltf = useGLTF(url)

  useLayoutEffect(() => {
    if (!gltf || !gltf.scene || !groupRef.current) return
    // Ensure transforms are up-to-date before measuring
    gltf.scene.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(gltf.scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    // Center horizontally (X, Z) and place base of model on the grid at y=0.
    // Use parent group's position for a constant world offset above the grid (independent of scale).
    gltf.scene.position.set(-center.x, -box.min.y, -center.z)
    // Prefer bounding sphere for a more stable scale across shapes
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    const radius = sphere && sphere.radius > 0 ? sphere.radius : Math.max(size.x, size.y, size.z) * 0.5
    const desiredRadius = getDesiredRadius() // target world radius
    const scale = radius > 0 ? desiredRadius / radius : 1
    groupRef.current.scale.setScalar(scale)
    groupRef.current.position.y = 0.01
    groupRef.current.updateMatrixWorld(true)
  }, [gltf, radiusVersion])

  useFrame(() => {
    // Disabled automatic model mesh rotation to allow the user free camera control.
  })

  const scene = gltf.scene
  if (loadError || !scene) {
    return <PlaceholderModel />
  }

  return (
    <group ref={groupRef}>
      <primitive object={scene} />
    </group>
  )
}

function PlaceholderModel() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    // Disabled automatic placeholder rotation per user request.
  })

  return (
    <group ref={groupRef}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2, 2, 2]} />
        <meshStandardMaterial color="#6366f1" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[3, 0, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#ec4899" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[-3, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.8, 2.5, 32]} />
        <meshStandardMaterial color="#14b8a6" metalness={0.2} roughness={0.6} />
      </mesh>
    </group>
  )
}

function SceneContent({ modelUrl, radiusVersion = 0 }: SceneProps) {
  const [gridVisible, setGridVisible] = useState(true)
  const [helperVisible, setHelperVisible] = useState(false)
  const three = useThree()

  // Ensure initial view is front-upper and not from underside when model/radius changes
  useEffect(() => {
    const desired = getDesiredRadius()
    const cam = three.camera as THREE.PerspectiveCamera
    cam.position.set(0, desired * 1.2, desired * 2.6)
    const controls = (three as any).controls
    if (controls && controls.target) {
      controls.target.set(0, desired * 0.4, 0)
      controls.update()
    }
  }, [three, modelUrl, radiusVersion])

  return (
    <>
      <PerspectiveCamera makeDefault position={[0, 3, 8]} fov={50} near={0.01} far={5000} />

      {/* Professional Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 10, 5]} intensity={0.9} castShadow />
      <pointLight position={[-5, 5, 5]} intensity={0.4} color="#6366f1" />
      <pointLight position={[5, -5, 5]} intensity={0.2} color="#06b6d4" />

      {/* Environment - studio lighting preset */}
      <Environment preset="studio" />

      {/* Model */}
      <Bounds fit clip observe margin={1.4}>
        <Suspense fallback={<PlaceholderModel />}>
          <Model url={modelUrl} radiusVersion={radiusVersion} />
        </Suspense>
      </Bounds>

      {/* Controls */}
      <OrbitControls
        makeDefault
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={0.1}
        maxDistance={2000}
        target={[0, 1, 0]}
        minPolarAngle={0.1}
        maxPolarAngle={Math.PI / 2 - 0.1}
        dampingFactor={0.05}
        rotateSpeed={1}
        panSpeed={0.8}
        zoomSpeed={0.8}
      />

      {/* Grid */}
      {gridVisible && (
        <Grid args={[25, 25]} cellColor="#6366f1" sectionColor="#1e293b" fadeDistance={100} fadeStrength={0.8} />
      )}

      {/* Transform Gizmo */}
      {helperVisible && (
        <GizmoHelper alignment="bottom-right" margin={[100, 100]}>
          <GizmoViewport axisHeadScale={1.1} />
        </GizmoHelper>
      )}
    </>
  )
}

function SceneControls() {
  return (
    <div className="absolute top-4 right-4 flex gap-2 z-10">
      <button
        onClick={() => {
          // Grid toggle handled in parent
        }}
        className="px-3 py-1.5 bg-black/50 hover:bg-black/70 text-white text-xs rounded border border-white/20 transition-colors"
        title="Toggle Grid"
      >
        Grid
      </button>
    </div>
  )
}

export default function Scene({ modelUrl, radiusVersion = 0 }: SceneProps) {
  return (
    <>
      <Canvas
        className="w-full h-full"
        dpr={[1, 2]}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          alpha: false,
        }}
        shadows="soft"
      >
        <color attach="background" args={["#0f172a"]} />
        <SceneContent modelUrl={modelUrl} radiusVersion={radiusVersion} />
      </Canvas>
      <SceneControls />
    </>
  )
}
