"use client"

import React from "react"
import NavBar from "@/components/NavBar"
import Hero from "@/components/Hero"
import PageContainer from "@/components/ui/PageContainer"
export default function Home() {
  return (
    <div>
      <NavBar />
      <PageContainer>
        <Hero />
      </PageContainer>
      {/* <div className="bg-primary-hover h-screen w-screen"></div> */}
    </div>
  )
}
