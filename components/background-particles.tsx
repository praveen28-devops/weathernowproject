"use client"

import { useEffect, useState } from "react"

interface BackgroundParticlesProps {
  weatherCondition: string
}

export function BackgroundParticles({ weatherCondition }: BackgroundParticlesProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; delay: number }>>([])

  useEffect(() => {
    if (weatherCondition.toLowerCase().includes("rain")) {
      const rainParticles = Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
      }))
      setParticles(rainParticles)
    } else if (weatherCondition.toLowerCase().includes("snow")) {
      const snowParticles = Array.from({ length: 15 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 5,
      }))
      setParticles(snowParticles)
    } else if (weatherCondition.toLowerCase().includes("sun")) {
      const sunParticles = Array.from({ length: 8 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 4,
      }))
      setParticles(sunParticles)
    } else {
      setParticles([])
    }
  }, [weatherCondition])

  const getParticleClass = () => {
    if (weatherCondition.toLowerCase().includes("rain")) return "particle-rain"
    if (weatherCondition.toLowerCase().includes("snow")) return "particle-snow"
    if (weatherCondition.toLowerCase().includes("sun")) return "particle-sun"
    return ""
  }

  return (
    <div className="particles-container">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`absolute w-1 h-4 bg-primary/30 ${getParticleClass()}`}
          style={{
            left: `${particle.x}%`,
            animationDelay: `${particle.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
