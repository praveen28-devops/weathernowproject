"use client"

import type React from "react"

import { useEffect, useState } from "react"

interface AnimatedUvMeterProps {
  uvIndex: number
  className?: string
}

export function AnimatedUvMeter({ uvIndex, className = "" }: AnimatedUvMeterProps) {
  const [animatedValue, setAnimatedValue] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedValue(uvIndex)
    }, 300)
    return () => clearTimeout(timer)
  }, [uvIndex])

  const getUvColor = (value: number) => {
    if (value <= 2) return "#4ade80" // green
    if (value <= 5) return "#facc15" // yellow
    if (value <= 7) return "#f97316" // orange
    if (value <= 10) return "#ef4444" // red
    return "#a855f7" // purple
  }

  const percentage = Math.min((animatedValue / 11) * 100, 100)

  return (
    <div className={`uv-meter w-full h-2 bg-muted rounded-full overflow-hidden ${className}`}>
      <div
        className="uv-progress h-full rounded-full transition-all duration-1000 ease-out"
        style={
          {
            width: `${percentage}%`,
            backgroundColor: getUvColor(animatedValue),
            "--progress-width": `${percentage}%`,
          } as React.CSSProperties
        }
      />
    </div>
  )
}
