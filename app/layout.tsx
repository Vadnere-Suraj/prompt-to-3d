import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "ModelForge - AI 3D Model Generator",
  description:
    "Generate production-ready 3D models from text prompts using AI. Export to GLTF, GLB, or FBX for use in game engines, 3D software, and web applications.",
  keywords: ["3D generation", "AI", "GLB", "GLTF", "FBX", "game engine"],
  authors: [{ name: "ModelForge" }],
  creator: "ModelForge",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://modelforge.app",
    title: "ModelForge - AI 3D Model Generator",
    description: "Generate production-ready 3D models from text prompts",
    siteName: "ModelForge",
  },
  twitter: {
    card: "summary_large_image",
    title: "ModelForge - AI 3D Model Generator",
    description: "Generate production-ready 3D models from text prompts",
  },
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
