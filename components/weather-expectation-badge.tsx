"use client"

import { Activity, AlertTriangle, CheckCircle } from "lucide-react"

interface WeatherExpectationBadgeProps {
  temperature: number
  condition: string
  uvIndex: number
  windSpeed: number
}

export function WeatherExpectationBadge({ temperature, condition, uvIndex, windSpeed }: WeatherExpectationBadgeProps) {
  const getActivityRecommendation = () => {
    if (temperature < 0) return { text: "Stay indoors", icon: AlertTriangle, class: "temp-comfort-cold" }
    if (temperature > 35) return { text: "Stay hydrated", icon: AlertTriangle, class: "temp-comfort-hot" }
    if (uvIndex > 8) return { text: "Use sun protection", icon: AlertTriangle, class: "temp-comfort-hot" }
    if (windSpeed > 25) return { text: "Windy conditions", icon: AlertTriangle, class: "temp-comfort-cold" }
    if (condition.toLowerCase().includes("rain"))
      return { text: "Indoor activities", icon: Activity, class: "temp-comfort-cold" }
    if (temperature >= 15 && temperature <= 25 && uvIndex <= 6)
      return { text: "Perfect for hiking", icon: CheckCircle, class: "temp-comfort-perfect" }
    return { text: "Great for outdoor activities", icon: Activity, class: "temp-comfort-perfect" }
  }

  const recommendation = getActivityRecommendation()
  const Icon = recommendation.icon

  return (
    <div
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium activity-badge ${recommendation.class}`}
    >
      <Icon className="w-4 h-4" />
      {recommendation.text}
    </div>
  )
}
