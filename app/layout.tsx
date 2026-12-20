import type { Metadata } from "next"
import localFont from "next/font/local"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils"

const glyseric = localFont({
  src: "./fonts/Glyseric.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-display",
  display: "swap",
})

const generalSans = localFont({
  src: "./fonts/GeneralSans-Variable.woff2",
  weight: "200 700",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
})

export const metadata: Metadata = {
  title: "About You · Dognosis Pre-Test Questionnaire",
  description:
    "Step 1 of 3: share a few details to help us prepare for your upcoming Dognosis breath sample collection visit.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        glyseric.variable,
        generalSans.variable,
        "font-sans"
      )}
    >
      <body className="min-h-svh bg-background text-foreground selection:bg-whiff-mint selection:text-sniff-green">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
