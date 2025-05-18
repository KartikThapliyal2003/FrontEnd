import type { Metadata } from "next"
import { Montserrat } from "next/font/google"
import "./globals.css"
import ToastProvider from "@/components/ui/ToastProvider"
import { AuthProvider } from "@/context/AuthProvider"

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
})

export const metadata: Metadata = {
  title: "Cab App",
  description: "Cab App",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={`${montserrat.variable} antialiased`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <ToastProvider />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}
