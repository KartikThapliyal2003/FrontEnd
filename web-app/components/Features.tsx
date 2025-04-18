import React from "react"
import { Car, DollarSign, Star, Users } from "lucide-react"
import Image from "next/image"

const features = [
  {
    icon: Car,
    title: "Luxury Fleet Experience",
    description:
      "Experience the pinnacle of comfort with our meticulously maintained luxury vehicles. From premium sedans to spacious SUVs, our diverse fleet ensures you travel in style and comfort. Each vehicle undergoes regular maintenance and thorough cleaning to provide you with a pristine travel experience.",
    image: "/features/1.png",
    classname: "",
  },
  {
    icon: DollarSign,
    title: "Transparent & Competitive Pricing",
    description:
      "Enjoy the best value for your money with our transparent pricing structure. No hidden charges, no surge pricing during peak hours. We offer competitive rates while maintaining the highest standards of service. Our dynamic pricing model ensures you get the best deal every time you ride with us.",
    image: "/features/2.png",
    classname: "",
  },
  {
    icon: Star,
    title: "Expert Professional Drivers",
    description:
      "Travel with confidence knowing you're in safe hands. Our drivers are carefully selected, thoroughly vetted, and continuously trained to provide exceptional service. With years of experience and excellent ratings, they ensure your journey is smooth, safe, and enjoyable.",
    image: "/features/3.png",
    classname: "object-[50%_40%]",
  },
  {
    icon: Users,
    title: "24/7 Premium Support",
    description:
      "Our dedicated support team is available round the clock to assist you with any queries or concerns. From booking assistance to emergency support, we're just a call away. Experience personalized attention and quick resolution of any issues you might face during your journey.",
    image: "/features/4.png",
    classname: "object-[50%_100%]",
  },
]

export default function Features() {
  return (
    <div id="features" className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-secondary mb-4">
          Why Choose Our Service?
        </h2>
        <p className="text-secondary-hover text-lg">
          Experience the best ride-hailing service with our premium features
        </p>
      </div>

      <div className="space-y-16">
        {features.map((feature, index) => (
          <div
            key={feature.title}
            className={`flex flex-col ${
              index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
            } items-center gap-8`}
          >
            <div className="w-full md:w-1/2">
              <div className="relative aspect-[16/12] w-4/5 mx-auto">
                <Image
                  src={feature.image}
                  alt={feature.title}
                  fill
                  className={`object-cover rounded-3xl ${feature.classname}`}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ borderRadius: "24px" }}
                />
              </div>
            </div>
            <div className="w-full md:w-1/2">
              <div className="p-8 rounded-xl bg-white shadow-sm hover:shadow-md transition-shadow duration-200">
                <div className="w-14 h-14 bg-primary-hover rounded-lg flex items-center justify-center mb-6">
                  <feature.icon className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="text-2xl font-semibold text-secondary mb-4">
                  {feature.title}
                </h3>
                <p className="text-secondary-hover leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
