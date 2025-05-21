import React from "react"
import Image from "next/image"
import { Clock, Download, MapPin, Shield } from "lucide-react"
import CustomButton from "./ui/Button"

const heroItems = [
  {
    icon: Clock,
    text: "24/7 service",
  },
  {
    icon: MapPin,
    text: "Available nationwide",
  },
  {
    icon: Shield,
    text: "Safe & secure",
  },
]

export default function Hero() {
  return (
    <div className="flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto px-4 py-8 lg:py-12 gap-8 h-full">
      <div className="flex-1 space-y-4 lg:space-y-6 w-full lg:max-w-xl">
        <h1 className="text-4xl lg:text-5xl font-bold leading-tight text-secondary">
          Ride with us,
          <br />
          save more than ever
        </h1>

        <p className="text-base lg:text-lg text-secondary-hover">
          Experience the most affordable ride-hailing service, offering
          unbeatable prices without compromising on safety, comfort, and
          convenience.
        </p>

        <div className="flex flex-wrap gap-3 lg:gap-4">
          <CustomButton>
            Download App
            <Download className="h-5 w-5 text-primary" />
          </CustomButton>
          <CustomButton variant="primary">Learn More</CustomButton>
        </div>

        <div className="flex flex-wrap gap-4 lg:gap-6 pt-2 lg:pt-4">
          {heroItems.map((item) => (
            <div className="flex items-center gap-2" key={item.text}>
              <item.icon className="h-5 w-5 text-secondary" />
              <span className="text-sm lg:text-base text-gray-600">
                {item.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 w-full lg:max-w-xl">
        <div className="aspect-[4/3.5] relative">
          <Image
            src="/hero-gif.gif"
            alt="Premium car interior"
            fill
            unoptimized
            className="object-cover rounded-2xl lg:rounded-3xl"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>
    </div>
  )
}
