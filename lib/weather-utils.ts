// Weather code mapping based on WMO Weather interpretation codes
export const weatherCodeMap: Record<number, { description: string; icon: string; condition: string }> = {
  0: { description: "Clear sky", icon: "sunny", condition: "clear" },
  1: { description: "Mainly clear", icon: "partly-cloudy", condition: "partly cloudy" },
  2: { description: "Partly cloudy", icon: "partly-cloudy", condition: "partly cloudy" },
  3: { description: "Overcast", icon: "cloudy", condition: "cloudy" },
  45: { description: "Fog", icon: "cloudy", condition: "foggy" },
  48: { description: "Depositing rime fog", icon: "cloudy", condition: "foggy" },
  51: { description: "Light drizzle", icon: "rainy", condition: "drizzle" },
  53: { description: "Moderate drizzle", icon: "rainy", condition: "drizzle" },
  55: { description: "Dense drizzle", icon: "rainy", condition: "drizzle" },
  56: { description: "Light freezing drizzle", icon: "rainy", condition: "freezing drizzle" },
  57: { description: "Dense freezing drizzle", icon: "rainy", condition: "freezing drizzle" },
  61: { description: "Slight rain", icon: "rainy", condition: "rainy" },
  63: { description: "Moderate rain", icon: "rainy", condition: "rainy" },
  65: { description: "Heavy rain", icon: "rainy", condition: "rainy" },
  66: { description: "Light freezing rain", icon: "rainy", condition: "freezing rain" },
  67: { description: "Heavy freezing rain", icon: "rainy", condition: "freezing rain" },
  71: { description: "Slight snow fall", icon: "snowy", condition: "snowy" },
  73: { description: "Moderate snow fall", icon: "snowy", condition: "snowy" },
  75: { description: "Heavy snow fall", icon: "snowy", condition: "snowy" },
  77: { description: "Snow grains", icon: "snowy", condition: "snowy" },
  80: { description: "Slight rain showers", icon: "rainy", condition: "showers" },
  81: { description: "Moderate rain showers", icon: "rainy", condition: "showers" },
  82: { description: "Violent rain showers", icon: "rainy", condition: "showers" },
  85: { description: "Slight snow showers", icon: "snowy", condition: "snow showers" },
  86: { description: "Heavy snow showers", icon: "snowy", condition: "snow showers" },
  95: { description: "Thunderstorm", icon: "stormy", condition: "stormy" },
  96: { description: "Thunderstorm with slight hail", icon: "stormy", condition: "stormy" },
  99: { description: "Thunderstorm with heavy hail", icon: "stormy", condition: "stormy" }
}

export function getWeatherInfo(weatherCode: number) {
  return weatherCodeMap[weatherCode] || { 
    description: "Unknown", 
    icon: "partly-cloudy", 
    condition: "unknown" 
  }
}

export function formatTemperature(temp: number, isCelsius: boolean = true): string {
  if (isCelsius) {
    return `${Math.round(temp)}°C`
  }
  return `${Math.round((temp * 9/5) + 32)}°F`
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  })
}

export function formatTime(timeString: string): string {
  const date = new Date(timeString)
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  })
}

export function getWindDirection(degrees: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  const index = Math.round(degrees / 22.5) % 16
  return directions[index]
}
