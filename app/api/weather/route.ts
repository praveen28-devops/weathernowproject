import { NextRequest, NextResponse } from 'next/server'

interface WeatherParams {
  latitude: number
  longitude: number
}

interface HourlyData {
  time: string[]
  temperature_2m: number[]
  relative_humidity_2m: number[]
  dew_point_2m: number[]
  precipitation_probability: number[]
  apparent_temperature: number[]
  precipitation: number[]
  rain: number[]
  showers: number[]
  snowfall: number[]
  snow_depth: number[]
  vapour_pressure_deficit: number[]
  et0_fao_evapotranspiration: number[]
  evapotranspiration: number[]
  visibility: number[]
  cloud_cover_high: number[]
  cloud_cover_mid: number[]
  cloud_cover_low: number[]
  cloud_cover: number[]
  surface_pressure: number[]
  pressure_msl: number[]
  weather_code: number[]
  wind_speed_10m: number[]
  wind_speed_120m: number[]
  wind_speed_80m: number[]
  wind_speed_180m: number[]
  wind_direction_10m: number[]
  wind_direction_80m: number[]
  wind_direction_180m: number[]
  wind_direction_120m: number[]
  wind_gusts_10m: number[]
  temperature_80m: number[]
  temperature_120m: number[]
  temperature_180m: number[]
  soil_moisture_3_to_9cm: number[]
  soil_moisture_1_to_3cm: number[]
  soil_temperature_54cm: number[]
  soil_temperature_18cm: number[]
  soil_temperature_6cm: number[]
  soil_temperature_0cm: number[]
  soil_moisture_0_to_1cm: number[]
  soil_moisture_9_to_27cm: number[]
  soil_moisture_27_to_81cm: number[]
}

interface OpenMeteoResponse {
  latitude: number
  longitude: number
  generationtime_ms: number
  utc_offset_seconds: number
  timezone: string
  timezone_abbreviation: string
  elevation: number
  hourly_units: Record<string, string>
  hourly: HourlyData
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const latitude = parseFloat(searchParams.get('latitude') || '52.52')
    const longitude = parseFloat(searchParams.get('longitude') || '13.41')

    const params = new URLSearchParams({
      latitude: latitude.toString(),
      longitude: longitude.toString(),
      hourly: [
        'temperature_2m',
        'relative_humidity_2m',
        'dew_point_2m',
        'precipitation_probability',
        'apparent_temperature',
        'precipitation',
        'rain',
        'showers',
        'snowfall',
        'snow_depth',
        'vapour_pressure_deficit',
        'et0_fao_evapotranspiration',
        'evapotranspiration',
        'visibility',
        'cloud_cover_high',
        'cloud_cover_mid',
        'cloud_cover_low',
        'cloud_cover',
        'surface_pressure',
        'pressure_msl',
        'weather_code',
        'wind_speed_10m',
        'wind_speed_120m',
        'wind_speed_80m',
        'wind_speed_180m',
        'wind_direction_10m',
        'wind_direction_80m',
        'wind_direction_180m',
        'wind_direction_120m',
        'wind_gusts_10m',
        'temperature_80m',
        'temperature_120m',
        'temperature_180m',
        'soil_moisture_3_to_9cm',
        'soil_moisture_1_to_3cm',
        'soil_temperature_54cm',
        'soil_temperature_18cm',
        'soil_temperature_6cm',
        'soil_temperature_0cm',
        'soil_moisture_0_to_1cm',
        'soil_moisture_9_to_27cm',
        'soil_moisture_27_to_81cm'
      ].join(','),
      forecast_days: '7'
    })

    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`)
    
    if (!response.ok) {
      throw new Error(`Open-Meteo API error: ${response.status}`)
    }

    const data: OpenMeteoResponse = await response.json()

    // Process the data to create daily summaries for 7-day forecast
    const dailyForecasts = []
    const hoursPerDay = 24
    const totalDays = 7

    for (let day = 0; day < totalDays; day++) {
      const startHour = day * hoursPerDay
      const endHour = startHour + hoursPerDay

      const dayData = {
        date: data.hourly.time[startHour]?.split('T')[0],
        temperature: {
          min: Math.min(...data.hourly.temperature_2m.slice(startHour, endHour)),
          max: Math.max(...data.hourly.temperature_2m.slice(startHour, endHour)),
          avg: data.hourly.temperature_2m.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay
        },
        humidity: data.hourly.relative_humidity_2m.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        precipitation: Math.max(...data.hourly.precipitation.slice(startHour, endHour)),
        precipitation_probability: Math.max(...data.hourly.precipitation_probability.slice(startHour, endHour)),
        wind_speed: data.hourly.wind_speed_10m.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        wind_direction: data.hourly.wind_direction_10m.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        pressure: data.hourly.pressure_msl.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        cloud_cover: data.hourly.cloud_cover.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        weather_code: Math.round(data.hourly.weather_code.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay),
        visibility: data.hourly.visibility.slice(startHour, endHour).reduce((a, b) => a + b, 0) / hoursPerDay,
        hourly_data: {
          time: data.hourly.time.slice(startHour, endHour),
          temperature: data.hourly.temperature_2m.slice(startHour, endHour),
          humidity: data.hourly.relative_humidity_2m.slice(startHour, endHour),
          precipitation: data.hourly.precipitation.slice(startHour, endHour),
          wind_speed: data.hourly.wind_speed_10m.slice(startHour, endHour),
          weather_code: data.hourly.weather_code.slice(startHour, endHour)
        }
      }
      
      dailyForecasts.push(dayData)
    }

    return NextResponse.json({
      location: {
        latitude: data.latitude,
        longitude: data.longitude,
        elevation: data.elevation,
        timezone: data.timezone
      },
      current: {
        temperature: data.hourly.temperature_2m[0],
        humidity: data.hourly.relative_humidity_2m[0],
        precipitation: data.hourly.precipitation[0],
        wind_speed: data.hourly.wind_speed_10m[0],
        wind_direction: data.hourly.wind_direction_10m[0],
        pressure: data.hourly.pressure_msl[0],
        weather_code: data.hourly.weather_code[0],
        visibility: data.hourly.visibility[0]
      },
      forecast: dailyForecasts,
      raw_data: data
    })

  } catch (error) {
    console.error('Weather API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch weather data' },
      { status: 500 }
    )
  }
}
