"use client"

import React, { useState, useEffect } from "react"
import CustomButton from "@/components/ui/Button"
import { Menu, X, LogOut, User } from "lucide-react"
import Link from "next/link"
import { brandName } from "@/constants/brandName"
import Image from "next/image"
import { useAuthContext } from "@/context/AuthProvider"
import { useRouter } from "next/navigation"

export default function DriverNavBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { logout, user } = useAuthContext()
  const router = useRouter()

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  const handleLogout = async () => {
    try {
      await logout()
      router.push("/driver/login")
    } catch (error) {
      console.error("Error logging out:", error)
    }
  }

  useEffect(() => {
    const handleScrollEffect = () => {
      if (window.scrollY > 20) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }

    window.addEventListener("scroll", handleScrollEffect)
    return () => window.removeEventListener("scroll", handleScrollEffect)
  }, [])

  return (
    <nav
      className={`py-3 px-3 fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-primary shadow-sm" : "bg-transparent"
      }`}
    >
      <div className="container-custom flex items-center justify-between">
        <Link href="/driver/profile" className="text-4xl font-bold text-secondary">
          <div className="flex items-center gap-2 justify-center">
            <Image
              src="/dela-logo.png"
              alt="Dela"
              width={100}
              height={100}
              className="h-10 w-10 rounded-lg"
            />
            {brandName}
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-6">
          <Link
            href="/driver/profile"
            className="text-secondary-hover font-medium hover:text-cab-teal transition-colors flex items-center gap-2"
          >
            <User size={20} />
            {user?.users?.name || "Profile"}
          </Link>
          <CustomButton 
            variant="secondary" 
            className="font-medium flex items-center gap-2"
            clickFunction={handleLogout}
          >
            <LogOut size={20} />
            Logout
          </CustomButton>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <button
            onClick={toggleMenu}
            className="text-secondary focus:outline-none"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden px-3 bg-primary absolute top-full left-0 right-0 shadow-md">
          <div className="container-custom py-4 flex flex-col space-y-4">
            <Link
              href="/driver/profile"
              className="text-secondary-hover hover:text-cab-teal transition-colors py-2 flex items-center gap-2"
            >
              <User size={20} />
              {user?.users?.name || "Profile"}
            </Link>
            <CustomButton 
              className="bg-secondary hover:bg-secondary-hover text-secondary-text w-full flex items-center justify-center gap-2"
              clickFunction={handleLogout}
            >
              <LogOut size={20} />
              Logout
            </CustomButton>
          </div>
        </div>
      )}
    </nav>
  )
} 