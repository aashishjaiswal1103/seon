import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { Providers } from "@/components/providers" // <-- 1. IMPORT THIS

const inter = Inter({ subsets: ["latin"] })
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "SEON | Grow With Power",
  description: "SEON is a leading UPS manufacturer providing reliable, intelligent, and efficient energy solutions.",
  generator: "v0.app",
  themeColor: "#FF7B00",
  openGraph: {
    title: "SEON | Grow With Power",
    description: "Reliable Power. Intelligent Design.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="icon"
          href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='45' fill='%23FF7B00'/><text x='50' y='60' fontSize='60' fontWeight='bold' textAnchor='middle' fill='white' fontFamily='monospace'>S</text></svg>"
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <Providers> {/* <-- 2. WRAP YOUR CHILDREN */}
          {children}
        </Providers> {/* <-- 3. WRAP YOUR CHILDREN */}
        <Analytics />
      </body>
    </html>
  )
}