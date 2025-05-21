"use client"

import React from "react"
import NavBar from "@/components/NavBar"
import Hero from "@/components/Hero"
import Features from "@/components/Features"
import Footer from "@/components/Footer"
import AnimatedPageContainer from "@/components/ui/AnimatedPageContainer"

export default function Home() {
  return (
    <div>
      <NavBar showBecomeDriver={true} />
      <AnimatedPageContainer>
        <Hero />
        <Features />
      </AnimatedPageContainer>
      <Footer />
    </div>
  )
}
