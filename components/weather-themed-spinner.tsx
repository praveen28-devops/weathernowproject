"use client"

import { CloudRain } from "lucide-react"

interface WeatherThemedSpinnerProps {
  size?: "sm" | "md" | "lg"
  className?: string
  showText?: boolean
}

export function WeatherThemedSpinner({ size = "md", className = "", showText = false }: WeatherThemedSpinnerProps) {
  const sizeClasses = {
    sm: "w-6 h-6",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className={`relative ${sizeClasses[size]}`}>
        <CloudRain className={`${sizeClasses[size]} text-primary animate-pulse`} />
      </div>

      {showText && <p className="text-sm text-muted-foreground animate-pulse">Loading weather data...</p>}
    </div>
  )
}
