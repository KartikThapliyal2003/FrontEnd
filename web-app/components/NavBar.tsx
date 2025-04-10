import React, { useState, useEffect } from "react"
import CustomButton from "@/components/ui/Button"
import { Menu, X } from "lucide-react"
import { brandName } from "@/constants/brandName"
import Link from "next/link"
const navItems = [
  {
    label: "Features",
    href: "#features",
  },
  {
    label: "How It Works",
    href: "#how-it-works",
  },
  {
    label: "Drive",
    href: "#drive",
  },
]

export default function NavBar() {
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

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-secondary-hover font-medium hover:text-cab-teal transition-colors"
            >
              {item.label}
            </a>
          ))}
          <CustomButton variant="secondary" className="font-medium">
            Download App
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
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-secondary-hover hover:text-cab-teal transition-colors py-2"
                onClick={toggleMenu}
              >
                {item.label}
              </a>
            ))}
            <CustomButton className="bg-secondary hover:bg-secondary-hover text-secondary-text w-full">
              Download App
            </CustomButton>
          </div>
        </div>
      )}
    </nav>
  )
}
