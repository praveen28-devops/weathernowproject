import { NextRequest, NextResponse } from 'next/server'

interface CurrentWeatherResponse {
  coord: {
    lon: number
    lat: number
  }
  weather: Array<{
    id: number
    main: string
    description: string
    icon: string
  }>
  base: string
  main: {
    temp: number
    feels_like: number
    temp_min: number
    temp_max: number
    pressure: number
    humidity: number
    sea_level?: number
    grnd_level?: number
  }
  visibility: number
  wind: {
    speed: number
    deg: number
    gust?: number
  }
  clouds: {
    all: number
  }
  dt: number
  sys: {
    type: number
    id: number
    country: string
    sunrise: number
    sunset: number
  }
  timezone: number
  id: number
  name: string
  cod: number
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lon = searchParams.get('lon')
    const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "f8eff71e64b8198d40753c16ff65aa5a"

    if (!lat || !lon) {
      return NextResponse.json(
        { error: 'Latitude and longitude parameters are required' },
        { status: 400 }
      )
    }

    // Use OpenWeatherMap Current Weather API
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    
    const response = await fetch(weatherUrl)
    
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`)
    }

    const data: CurrentWeatherResponse = await response.json()

    // Calculate UV Index (simplified calculation based on weather conditions and time)
    const getUVIndex = (weatherMain: string, cloudiness: number): number => {
      const hour = new Date().getHours()
      if (hour < 6 || hour > 18) return 0 // No UV at night
      
      let baseUV = 7 // Mid-day UV
      if (hour < 10 || hour > 16) baseUV = 4
      if (hour < 8 || hour > 17) baseUV = 2
      
      // Reduce UV based on cloud cover
      const cloudFactor = (100 - cloudiness) / 100
      baseUV = Math.round(baseUV * cloudFactor)
      
      return Math.max(0, Math.min(11, baseUV))
    }

    const transformedData = {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      condition: data.weather[0].description,
      humidity: data.main.humidity,
      windSpeed: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
      pressure: data.main.pressure,
      icon: data.weather[0].icon,
      feelsLike: Math.round(data.main.feels_like),
      uvIndex: getUVIndex(data.weather[0].main, data.clouds.all),
      visibility: Math.round(data.visibility / 1000), // Convert meters to kilometers
      coordinates: {
        lat: data.coord.lat,
        lon: data.coord.lon
      }
    }

    return NextResponse.json(transformedData)

  } catch (error) {
    console.error('Current Weather API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch current weather data' },
      { status: 500 }
    )
  }
}
