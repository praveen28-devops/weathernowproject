import { NextRequest, NextResponse } from 'next/server'

interface GeocodeResult {
  name: string
  local_names?: Record<string, string>
  lat: number
  lon: number
  country: string
  state?: string
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const city = searchParams.get('city')
    const API_KEY = process.env.NEXT_PUBLIC_API_KEY || "f8eff71e64b8198d40753c16ff65aa5a"

    if (!city) {
      return NextResponse.json(
        { error: 'City parameter is required' },
        { status: 400 }
      )
    }

    // Use OpenWeatherMap Geocoding API
    const geocodingUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=5&appid=${API_KEY}`
    
    const response = await fetch(geocodingUrl)
    
    if (!response.ok) {
      throw new Error(`Geocoding API error: ${response.status}`)
    }

    const data: GeocodeResult[] = await response.json()

    if (data.length === 0) {
      return NextResponse.json(
        { error: 'City not found' },
        { status: 404 }
      )
    }

    // Return the first (most relevant) result
    const result = data[0]
    
    return NextResponse.json({
      name: result.name,
      country: result.country,
      state: result.state,
      lat: result.lat,
      lon: result.lon,
      alternatives: data.slice(1).map(item => ({
        name: item.name,
        country: item.country,
        state: item.state,
        lat: item.lat,
        lon: item.lon
      }))
    })

  } catch (error) {
    console.error('Geocoding API error:', error)
    return NextResponse.json(
      { error: 'Failed to geocode city' },
      { status: 500 }
    )
  }
}
