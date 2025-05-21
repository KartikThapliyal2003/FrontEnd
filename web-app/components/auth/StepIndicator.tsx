import { CheckCircle2 } from "lucide-react"

interface Step {
  id: number
  name: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
}

export default function StepIndicator({
  steps,
  currentStep,
}: StepIndicatorProps) {
  return (
    <div className="w-full bg-gray-50 border-b border-gray-100 sticky top-[60px] z-40">
      <div className="max-w-4xl mx-auto px-8 py-5">
        <ol className="flex items-center w-full">
          {steps.map((step, i) => (
            <li
              key={step.id}
              className={`flex items-center ${
                i < steps.length - 1 ? "w-full" : ""
              }`}
            >
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  currentStep >= step.id
                    ? "bg-black text-white"
                    : "bg-gray-200 text-gray-600"
                } shrink-0`}
              >
                {currentStep > step.id ? <CheckCircle2 size={20} /> : step.id}
              </div>
              <span
                className={`ms-3 ${
                  currentStep >= step.id ? "font-medium" : "text-gray-500"
                }`}
              >
                {step.name}
              </span>
              {i < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-4 ${
                    currentStep > step.id ? "bg-black" : "bg-gray-200"
                  }`}
                ></div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
