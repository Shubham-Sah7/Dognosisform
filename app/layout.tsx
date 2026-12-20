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

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "About You · Dognosis Pre-Test Questionnaire",
  description:
    "Step 1 of 3: share a few details to help us prepare for your upcoming Dognosis breath sample collection visit.",
  openGraph: {
    title: "About You · Dognosis Pre-Test Questionnaire",
    description:
      "Step 1 of 3: share a few details to help us prepare for your upcoming Dognosis breath sample collection visit.",
    type: "website",
    images: [
      {
        url: "/case-study/d-welcome.webp",
        width: 1800,
        height: 1125,
        alt: "Dognosis Pre-Test Questionnaire",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About You · Dognosis Pre-Test Questionnaire",
    description:
      "Step 1 of 3: share a few details to help us prepare for your upcoming Dognosis breath sample collection visit.",
    images: ["/case-study/d-welcome.webp"],
  },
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
