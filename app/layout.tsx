import type { Metadata } from "next"
import { Inter } from "next/font/google"
import type React from "react"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  title: "AisaDev Record - Professional Financial Management",
  description: "Enterprise-grade expense tracking system by AisaDev Software House",
  generator: "AisaDev Software House",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${inter.style.fontFamily};
  --font-inter: ${inter.variable};
}
        `}</style>
      </head>
      <body className={`${inter.variable} antialiased`}>{children}</body>
    </html>
  )
}
