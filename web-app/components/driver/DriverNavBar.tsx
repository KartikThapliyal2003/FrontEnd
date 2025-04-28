import React, { useState, useEffect } from "react"
import CustomButton from "@/components/ui/Button"
import { Menu, X, Download, Home } from "lucide-react"
import { brandName } from "@/constants/brandName"
import Link from "next/link"

export default function DriverNavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={`py-3 px-3 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-primary shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="container-custom flex items-center justify-between">
        <div className="flex items-center">
          <Link href="/" className="text-2xl font-bold text-secondary">
            {brandName}
          </Link>
        </div>

        <div className="flex items-center space-x-8">
          <CustomButton variant="secondary" className="font-medium">
            <Download className="h-5 w-5 mr-2" />
            Download Driver App
          </CustomButton>
        </div>
      </div>
    </nav>
  )
}
