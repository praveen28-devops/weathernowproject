"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Cloud,
  Sun,
  CloudRain,
  Wind,
  Droplets,
  Gauge,
  Eye,
  TvIcon as UvIcon,
  RotateCcw,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { WeatherThemedSpinner } from "./weather-themed-spinner"
import { WeatherExpectationBadge } from "./weather-expectation-badge"
import { AnimatedUvMeter } from "./animated-uv-meter"
import { WindCompass } from "./wind-compass"

interface WeatherData {
  city: string
  country: string
  temperature: number
  condition: string
  humidity: number
  windSpeed: number
  pressure: number
  icon: string
  feelsLike: number
  uvIndex: number
  visibility: number
}

interface WeatherCardProps {
  weatherData: WeatherData | null
  isLoading: boolean
  error: string | null
  isCelsius: boolean
  onToggleUnit: () => void
  onRetry: () => void
}

const getWeatherIcon = (condition: string) => {
  const lowerCondition = condition.toLowerCase()
  if (lowerCondition.includes("sun") || lowerCondition.includes("clear")) {
    return <Sun className="w-16 h-16 text-accent weather-icon-sunny" />
  } else if (lowerCondition.includes("rain") || lowerCondition.includes("drizzle")) {
    return <CloudRain className="w-16 h-16 text-primary weather-icon-rainy" />
  } else if (lowerCondition.includes("cloud")) {
    return <Cloud className="w-16 h-16 text-muted-foreground weather-icon-cloudy" />
  } else if (lowerCondition.includes("snow")) {
    return <Cloud className="w-16 h-16 text-primary weather-icon-snowy" />
  } else if (lowerCondition.includes("storm")) {
    return <CloudRain className="w-16 h-16 text-destructive weather-icon-stormy" />
  } else if (lowerCondition.includes("wind")) {
    return <Wind className="w-16 h-16 text-primary weather-icon-windy" />
  }
  return <Sun className="w-16 h-16 text-accent weather-icon-sunny" />
}

const convertTemperature = (temp: number, toCelsius: boolean) => {
  if (toCelsius) {
    return temp
  } else {
    return Math.round((temp * 9) / 5 + 32)
  }
}

const getUvDescription = (uvIndex: number) => {
  if (uvIndex <= 2) return "Low"
  if (uvIndex <= 5) return "Moderate"
  if (uvIndex <= 7) return "High"
  if (uvIndex <= 10) return "Very High"
  return "Extreme"
}

export function WeatherCard({ weatherData, isLoading, error, isCelsius, onToggleUnit, onRetry }: WeatherCardProps) {
  if (isLoading) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-lg slide-up">
        <CardContent className="flex items-center justify-center p-8">
          <WeatherThemedSpinner size="lg" showText={true} />
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-lg border-destructive shake-error">
        <CardContent className="p-6 text-center">
          <p className="text-destructive font-medium mb-4">{error}</p>
          <p className="text-sm text-muted-foreground mb-4">Please check the city name and try again.</p>
          <Button
            onClick={onRetry}
            variant="outline"
            size="sm"
            className="gap-2 bg-transparent button-press hover-lift"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    )
  }

  if (!weatherData) {
    return (
      <Card className="w-full max-w-md mx-auto shadow-lg fade-in">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 skeleton rounded-full" />
          <div className="h-4 skeleton rounded mb-2" />
          <div className="h-3 skeleton rounded w-3/4 mx-auto" />
        </CardContent>
      </Card>
    )
  }

  const displayTemp = convertTemperature(weatherData.temperature, isCelsius)
  const displayFeelsLike = convertTemperature(weatherData.feelsLike, isCelsius)
  const tempUnit = isCelsius ? "°C" : "°F"

  const tempTrend = weatherData.feelsLike > weatherData.temperature ? "up" : "down"

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg hover-lift slide-up">
      <CardHeader className="text-center pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-bold text-foreground">
            {weatherData.city}, {weatherData.country}
          </CardTitle>
          <Button
            onClick={onToggleUnit}
            variant="outline"
            size="sm"
            className="text-xs bg-transparent button-press hover-lift"
          >
            {isCelsius ? "°F" : "°C"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-6">
        <div className="text-center mb-4">
          <WeatherExpectationBadge
            temperature={weatherData.temperature}
            condition={weatherData.condition}
            uvIndex={weatherData.uvIndex}
            windSpeed={weatherData.windSpeed}
          />
        </div>

        <div className="text-center mb-6">
          <div className="flex items-center justify-center mb-4">{getWeatherIcon(weatherData.condition)}</div>
          <div className="text-6xl font-bold text-foreground mb-2 fade-in">
            {displayTemp}
            {tempUnit}
          </div>
          <p className="text-lg text-muted-foreground capitalize mb-2">{weatherData.condition}</p>

          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>
              Feels like {displayFeelsLike}
              {tempUnit}
            </span>
            {tempTrend === "up" ? (
              <TrendingUp className="w-4 h-4 trend-arrow-up" />
            ) : (
              <TrendingDown className="w-4 h-4 trend-arrow-down" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
          <div className="text-center hover-lift">
            <Droplets className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">Humidity</p>
            <p className="font-semibold text-foreground">{weatherData.humidity}%</p>
          </div>

          <div className="text-center hover-lift">
            <WindCompass direction={225} speed={weatherData.windSpeed} className="mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">Wind</p>
          </div>

          <div className="text-center hover-lift">
            <Gauge className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">Pressure</p>
            <p className="font-semibold text-foreground">{weatherData.pressure} hPa</p>
          </div>

          <div className="text-center hover-lift">
            <UvIcon className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">UV Index</p>
            <p className="font-semibold text-foreground mb-1">
              {weatherData.uvIndex} ({getUvDescription(weatherData.uvIndex)})
            </p>
            <AnimatedUvMeter uvIndex={weatherData.uvIndex} />
          </div>
        </div>

        <div className="flex justify-center pt-4 border-t border-border mt-4">
          <div className="text-center hover-lift">
            <Eye className="w-5 h-5 text-primary mx-auto mb-1" />
            <p className="text-sm text-muted-foreground">Visibility</p>
            <p className="font-semibold text-foreground">{weatherData.visibility} km</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
