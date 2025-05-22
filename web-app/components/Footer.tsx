import React from "react"
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react"
import CustomButton from "./ui/Button"
import { brandName } from "@/constants/brandName"
import Link from "next/link"

const socialLinks = [
  { icon: Facebook, href: "https://facebook.com" },
  { icon: Twitter, href: "https://x.com" },
  { icon: Instagram, href: "https://instagram.com" },
  { icon: Linkedin, href: "https://linkedin.com" },
]

export default function Footer() {
  return (
    <footer className="bg-white border-t">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-4">
            <div className="flex items-center gap-6">
              {socialLinks.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  className="text-secondary-hover hover:text-secondary transition-colors"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
            <p className="text-secondary-hover text-sm">
              © {new Date().getFullYear()} {brandName}
            </p>
          </div>

          <Link href="/driver/register">
            <CustomButton>Become a Driver</CustomButton>
          </Link>
        </div>
      </div>
    </footer>
  )
}
