import type { Metadata } from "next"
import { Bebas_Neue, Barlow_Condensed, Space_Mono } from "next/font/google"
import Cursor from "@/components/Cursor"
import "./globals.css"

const bebasNeue = Bebas_Neue({
  weight: "400",
  variable: "--font-bebas-neue",
  subsets: ["latin"],
  display: "swap",
})

const barlowCondensed = Barlow_Condensed({
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  display: "swap",
})

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  variable: "--font-space-mono",
  subsets: ["latin"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Adrian Lindeque — Creative Developer & Designer",
  description: "Portfolio of Adrian Lindeque, Creative Developer & Designer based in South Africa.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${barlowCondensed.variable} ${spaceMono.variable}`}
    >
      <body>
        <Cursor />
        {children}
      </body>
    </html>
  )
}
