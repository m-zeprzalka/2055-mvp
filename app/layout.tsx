import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "PROJEKT 2055 - Terminal",
  description: "Gra tekstowa sci-fi/cyberpunk",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  )
}
