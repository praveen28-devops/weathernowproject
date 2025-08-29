"use client"

import type React from "react"
import { Wind } from "lucide-react"

interface WindCompassProps {
  direction: number // degrees
  speed: number
  className?: string
}

export function WindCompass({ direction, speed, className = "" }: WindCompassProps) {
  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <div className="relative w-8 h-8">
        <div className="absolute inset-0 rounded-full border-2 border-muted-foreground/20" />
        <Wind
          className="absolute inset-0 w-5 h-5 m-auto text-primary wind-compass"
          style={
            {
              transform: `rotate(${direction}deg)`,
              "--wind-direction": `${direction}deg`,
            } as React.CSSProperties
          }
        />
      </div>
      <div className="text-xs font-medium text-foreground">{speed} km/h</div>
    </div>
  )
}
