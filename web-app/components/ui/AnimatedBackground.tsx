import React from "react"

export default function AnimatedBackground({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="relative min-h-screen w-full bg-primary overflow-hidden">
      {/* <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-beam-1)]/5 via-[var(--color-beam-2)]/5 to-[var(--color-beam-3)]/5" />
      </div>

      <div className="absolute inset-0 animate-rotate-beam origin-center">
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-beam-1)]/10 to-transparent w-1/3 h-full transform -skew-x-12" />
      </div>

      <div
        className="absolute inset-0 animate-rotate-beam origin-center"
        style={{ animationDelay: "-10s" }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-beam-2)]/10 to-transparent w-1/3 h-full transform -skew-x-12" />
      </div>

      <div className="absolute inset-0 animate-move-beam">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-beam-3)]/10 to-transparent w-full h-1/3 transform -skew-y-12" />
      </div> */}

      <div className="relative z-10">{children}</div>
    </div>
  )
}
