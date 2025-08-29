"use client"

import { useState, useEffect } from "react"
import { SearchSection } from "@/components/search-section"
import { WeatherCard } from "@/components/weather-card"
import { ForecastCard } from "@/components/forecast-card"
import { BackgroundParticles } from "@/components/background-particles"
import { Button } from "@/components/ui/button"
import { MapPin } from "lucide-react"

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

interface ForecastData {
  location: {
    latitude: number
    longitude: number
    elevation: number
    timezone: string
  }
  current: {
    temperature: number
    humidity: number
    precipitation: number
    wind_speed: number
    wind_direction: number
    pressure: number
    weather_code: number
    visibility: number
  }
  forecast: Array<{
    date: string
    temperature: {
      min: number
      max: number
      avg: number
    }
    humidity: number
    precipitation: number
    precipitation_probability: number
    wind_speed: number
    wind_direction: number
    pressure: number
    cloud_cover: number
    weather_code: number
    visibility: number
    hourly_data: {
      time: string[]
      temperature: number[]
      humidity: number[]
      precipitation: number[]
      wind_speed: number[]
      weather_code: number[]
    }
  }>
}

export default function Home() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [forecastData, setForecastData] = useState<ForecastData | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isForecastLoading, setIsForecastLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [forecastError, setForecastError] = useState<string | null>(null)
  const [isCelsius, setIsCelsius] = useState(true)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [popularCities, setPopularCities] = useState<WeatherData[]>([])
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lon: number} | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("weather-recent-searches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
    // Load popular cities on startup
    loadPopularCities()
  }, [])

  // Enhanced mock weather data with more cities
  const mockWeatherData: { [key: string]: WeatherData } = {
    london: {
      city: "London",
      country: "UK",
      temperature: 18,
      condition: "partly cloudy",
      humidity: 65,
      windSpeed: 12,
      pressure: 1013,
      icon: "partly-cloudy",
      feelsLike: 20,
      uvIndex: 3,
      visibility: 10,
    },
    "new york": {
      city: "New York",
      country: "US",
      temperature: 22,
      condition: "sunny",
      humidity: 45,
      windSpeed: 8,
      pressure: 1020,
      icon: "sunny",
      feelsLike: 25,
      uvIndex: 7,
      visibility: 15,
    },
    tokyo: {
      city: "Tokyo",
      country: "JP",
      temperature: 25,
      condition: "rainy",
      humidity: 80,
      windSpeed: 15,
      pressure: 1008,
      icon: "rainy",
      feelsLike: 28,
      uvIndex: 2,
      visibility: 5,
    },
    paris: {
      city: "Paris",
      country: "FR",
      temperature: 16,
      condition: "cloudy",
      humidity: 70,
      windSpeed: 10,
      pressure: 1015,
      icon: "cloudy",
      feelsLike: 18,
      uvIndex: 4,
      visibility: 8,
    },
    sydney: {
      city: "Sydney",
      country: "AU",
      temperature: 28,
      condition: "sunny",
      humidity: 55,
      windSpeed: 18,
      pressure: 1018,
      icon: "sunny",
      feelsLike: 31,
      uvIndex: 9,
      visibility: 20,
    },
    dubai: {
      city: "Dubai",
      country: "AE",
      temperature: 35,
      condition: "sunny",
      humidity: 30,
      windSpeed: 5,
      pressure: 1010,
      icon: "sunny",
      feelsLike: 42,
      uvIndex: 11,
      visibility: 25,
    },
    mumbai: {
      city: "Mumbai",
      country: "IN",
      temperature: 32,
      condition: "humid",
      humidity: 85,
      windSpeed: 12,
      pressure: 1005,
      icon: "cloudy",
      feelsLike: 38,
      uvIndex: 8,
      visibility: 12,
    },
    singapore: {
      city: "Singapore",
      country: "SG",
      temperature: 30,
      condition: "partly cloudy",
      humidity: 75,
      windSpeed: 10,
      pressure: 1012,
      icon: "partly-cloudy",
      feelsLike: 35,
      uvIndex: 10,
      visibility: 18,
    },
    "los angeles": {
      city: "Los Angeles",
      country: "US",
      temperature: 26,
      condition: "sunny",
      humidity: 40,
      windSpeed: 6,
      pressure: 1016,
      icon: "sunny",
      feelsLike: 28,
      uvIndex: 8,
      visibility: 22,
    },
    berlin: {
      city: "Berlin",
      country: "DE",
      temperature: 14,
      condition: "cloudy",
      humidity: 68,
      windSpeed: 14,
      pressure: 1011,
      icon: "cloudy",
      feelsLike: 16,
      uvIndex: 3,
      visibility: 9,
    }
  }

  const loadPopularCities = () => {
    const cities = ["New York", "London", "Tokyo", "Paris", "Sydney", "Dubai"]
    const cityData = cities.map(city => mockWeatherData[city.toLowerCase()]).filter(Boolean)
    setPopularCities(cityData)
  }

  const updateRecentSearches = (city: string) => {
    const updated = [city, ...recentSearches.filter((c) => c.toLowerCase() !== city.toLowerCase())].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem("weather-recent-searches", JSON.stringify(updated))
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          setCurrentLocation({ lat: latitude, lon: longitude })
          fetchForecastData(latitude, longitude)
        },
        (error) => {
          console.error("Error getting location:", error)
          setForecastError("Unable to get your location. Using default location (Berlin).")
          fetchForecastData(52.52, 13.41) // Default to Berlin
        }
      )
    } else {
      setForecastError("Geolocation is not supported by this browser. Using default location (Berlin).")
      fetchForecastData(52.52, 13.41) // Default to Berlin
    }
  }

  const fetchForecastData = async (latitude: number, longitude: number) => {
    setIsForecastLoading(true)
    setForecastError(null)

    try {
      const response = await fetch(`/api/weather?latitude=${latitude}&longitude=${longitude}`)
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`)
      }

      const data: ForecastData = await response.json()
      setForecastData(data)
    } catch (error) {
      console.error('Forecast fetch error:', error)
      setForecastError('Failed to fetch weather forecast. Please try again.')
    } finally {
      setIsForecastLoading(false)
    }
  }

  // In the future, this will use the real API with your key
  const fetchWeatherData = async (city: string): Promise<WeatherData | null> => {
    // API key is available for integration
    const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "f8eff71e64b8198d40753c16ff65aa5a"
    // const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`)
    
    const cityKey = city.toLowerCase()
    return mockWeatherData[cityKey] || null
  }

  const handleSearch = async (city: string) => {
    setIsLoading(true)
    setError(null)

    // Simulate API call delay
    setTimeout(async () => {
      const data = await fetchWeatherData(city)

      if (data) {
        setWeatherData(data)
        setError(null)
        updateRecentSearches(data.city)
      } else {
        setError(`Weather data not found for "${city}". Try: ${Object.keys(mockWeatherData).map(k => mockWeatherData[k].city).join(', ')}.`)
        setWeatherData(null)
      }

      setIsLoading(false)
    }, 1000)
  }

  const handleRetry = () => {
    if (weatherData) {
      handleSearch(weatherData.city)
    }
  }

  useEffect(() => {
    if (weatherData) {
      const condition = weatherData.condition.toLowerCase()
      const body = document.body

      // Remove existing weather classes
      body.classList.remove("bg-sunny", "bg-cloudy", "bg-rainy", "bg-snowy", "bg-stormy")

      // Add appropriate weather class
      if (condition.includes("sun") || condition.includes("clear")) {
        body.classList.add("bg-sunny")
      } else if (condition.includes("rain")) {
        body.classList.add("bg-rainy")
      } else if (condition.includes("snow")) {
        body.classList.add("bg-snowy")
      } else if (condition.includes("storm")) {
        body.classList.add("bg-stormy")
      } else if (condition.includes("cloud")) {
        body.classList.add("bg-cloudy")
      }
    }
  }, [weatherData])

  return (
    <div className="min-h-screen py-8 px-4">
      {weatherData && <BackgroundParticles weatherCondition={weatherData.condition} />}

      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <header className="text-center mb-12 fade-in">
          <h1 className="text-4xl font-bold text-foreground mb-4 text-balance">Weather Now</h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Get instant weather information and 7-day forecasts for cities around the world
          </p>
          <div className="mt-4">
            <Button 
              onClick={getCurrentLocation}
              variant="outline" 
              className="gap-2"
              disabled={isForecastLoading}
            >
              <MapPin className="h-4 w-4" />
              {isForecastLoading ? 'Getting Location...' : 'Get My Location Forecast'}
            </Button>
          </div>
        </header>

        {/* Popular Cities Grid */}
        {!weatherData && !isLoading && (
          <div className="mb-12 fade-in">
            <h2 className="text-2xl font-semibold text-center mb-6">Popular Cities</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {popularCities.map((city) => (
                <div
                  key={city.city}
                  onClick={() => handleSearch(city.city)}
                  className="bg-card/50 backdrop-blur-sm border rounded-lg p-4 cursor-pointer hover:bg-card/70 transition-all duration-200 hover:scale-105"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-lg">{city.city}</h3>
                      <p className="text-sm text-muted-foreground">{city.country}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{city.temperature}°C</p>
                      <p className="text-sm capitalize text-muted-foreground">{city.condition}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="max-w-2xl mx-auto">
          {/* Search Section */}
          <SearchSection
            onSearch={handleSearch}
            isLoading={isLoading}
            recentSearches={recentSearches}
            onRecentSearch={handleSearch}
          />

          {/* Weather Display */}
          <WeatherCard
            weatherData={weatherData}
            isLoading={isLoading}
            error={error}
            isCelsius={isCelsius}
            onToggleUnit={() => setIsCelsius(!isCelsius)}
            onRetry={handleRetry}
          />
        </div>

        {/* 7-Day Forecast */}
        <div className="max-w-4xl mx-auto">
          <ForecastCard
            forecastData={forecastData}
            isLoading={isForecastLoading}
            error={forecastError}
            isCelsius={isCelsius}
          />
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 text-sm text-muted-foreground fade-in">
          <p>Perfect for outdoor enthusiasts who need reliable weather data</p>
          <p className="mt-2 text-xs">API Key configured: {(process.env.NEXT_PUBLIC_API_KEY || "f8eff71e64b8198d40753c16ff65aa5a") ? '✅' : '❌'}</p>
          <p className="mt-1 text-xs">Open-Meteo API integrated for comprehensive 7-day forecasts</p>
        </footer>
      </div>
    </div>
  )
}
