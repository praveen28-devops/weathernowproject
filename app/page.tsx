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
  coordinates?: {
    lat: number
    lon: number
  }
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
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lon: number, city?: string} | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("weather-recent-searches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  const updateRecentSearches = (city: string) => {
    const updated = [city, ...recentSearches.filter((c) => c.toLowerCase() !== city.toLowerCase())].slice(0, 5)
    setRecentSearches(updated)
    localStorage.setItem("weather-recent-searches", JSON.stringify(updated))
  }

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords
          
          try {
            // Get city name from coordinates
            const reverseGeoResponse = await fetch(`/api/reverse-geocoding?lat=${latitude}&lon=${longitude}`)
            let cityName = 'Unknown Location'
            
            if (reverseGeoResponse.ok) {
              const locationData = await reverseGeoResponse.json()
              cityName = `${locationData.city}, ${locationData.country}`
            }
            
            setCurrentLocation({ lat: latitude, lon: longitude, city: cityName })
            fetchForecastData(latitude, longitude)
            
            // Also fetch current weather for this location
            const weatherResponse = await fetch(`/api/current-weather?lat=${latitude}&lon=${longitude}`)
            if (weatherResponse.ok) {
              const weatherData = await weatherResponse.json()
              setWeatherData(weatherData)
            }
          } catch (error) {
            console.error("Error getting location details:", error)
            setCurrentLocation({ lat: latitude, lon: longitude, city: 'Unknown Location' })
            fetchForecastData(latitude, longitude)
          }
        },
        (error) => {
          console.error("Error getting location:", error)
          setForecastError("Unable to get your location. Please search for a city manually.")
        }
      )
    } else {
      setForecastError("Geolocation is not supported by this browser. Please search for a city manually.")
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

  // Fetch weather data using real APIs
  const fetchWeatherData = async (city: string): Promise<WeatherData | null> => {
    try {
      // First, get coordinates for the city
      const geocodeResponse = await fetch(`/api/geocoding?city=${encodeURIComponent(city)}`)
      
      if (!geocodeResponse.ok) {
        throw new Error(`City not found: ${city}`)
      }

      const geocodeData = await geocodeResponse.json()
      
      // Then get current weather for those coordinates
      const weatherResponse = await fetch(`/api/current-weather?lat=${geocodeData.lat}&lon=${geocodeData.lon}`)
      
      if (!weatherResponse.ok) {
        throw new Error(`Weather data not available for ${city}`)
      }

      const weatherData = await weatherResponse.json()
      
      // Also fetch forecast data for the location
      fetchForecastData(geocodeData.lat, geocodeData.lon)
      
      return weatherData
    } catch (error) {
      console.error('Error fetching weather data:', error)
      return null
    }
  }

  const handleSearch = async (city: string) => {
    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchWeatherData(city)

      if (data) {
        setWeatherData(data)
        setError(null)
        updateRecentSearches(data.city)
      } else {
        setError(`Weather data not found for "${city}". Please check the city name and try again.`)
        setWeatherData(null)
      }
    } catch (error) {
      console.error('Search error:', error)
      setError(`Failed to fetch weather data for "${city}". Please try again.`)
      setWeatherData(null)
    } finally {
      setIsLoading(false)
    }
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
            {currentLocation?.city && (
              <p className="text-sm text-muted-foreground mt-2">
                Current location: {currentLocation.city}
              </p>
            )}
          </div>
        </header>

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
          <p>Weather data powered by OpenWeatherMap and Open-Meteo APIs</p>
        </footer>
      </div>
    </div>
  )
}
