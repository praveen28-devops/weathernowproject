"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatTemperature, formatDate, formatTime, getWeatherInfo, getWindDirection } from "@/lib/weather-utils"
import { Cloud, Droplets, Wind, Eye, Gauge, Thermometer, Calendar, Clock } from "lucide-react"

interface HourlyData {
  time: string[]
  temperature: number[]
  humidity: number[]
  precipitation: number[]
  wind_speed: number[]
  weather_code: number[]
}

interface DailyForecast {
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
  hourly_data: HourlyData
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
  forecast: DailyForecast[]
}

interface ForecastCardProps {
  forecastData: ForecastData | null
  isLoading: boolean
  error: string | null
  isCelsius: boolean
}

export function ForecastCard({ forecastData, isLoading, error, isCelsius }: ForecastCardProps) {
  const [selectedDay, setSelectedDay] = useState(0)

  if (isLoading) {
    return (
      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-2">Loading 7-day forecast...</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="mt-6">
        <CardContent className="p-6">
          <div className="text-center text-red-500">
            <p>{error}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!forecastData) {
    return null
  }

  const selectedDayData = forecastData.forecast[selectedDay]

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          7-Day Weather Forecast
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {forecastData.location.timezone} • Elevation: {forecastData.location.elevation}m
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="daily" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="daily">Daily Overview</TabsTrigger>
            <TabsTrigger value="hourly">Hourly Details</TabsTrigger>
          </TabsList>
          
          <TabsContent value="daily" className="space-y-4">
            <div className="grid gap-2">
              {forecastData.forecast.map((day, index) => {
                const weatherInfo = getWeatherInfo(day.weather_code)
                const isToday = index === 0
                
                return (
                  <div
                    key={day.date}
                    onClick={() => setSelectedDay(index)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-accent/50 ${
                      selectedDay === index ? 'bg-accent border-primary' : 'bg-card'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-center min-w-[60px]">
                          <p className="text-sm font-medium">
                            {isToday ? 'Today' : formatDate(day.date)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {day.date.split('-').slice(1).join('/')}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                            weatherInfo.icon === 'sunny' ? 'bg-yellow-100 text-yellow-800' :
                            weatherInfo.icon === 'rainy' ? 'bg-blue-100 text-blue-800' :
                            weatherInfo.icon === 'cloudy' ? 'bg-gray-100 text-gray-800' :
                            weatherInfo.icon === 'snowy' ? 'bg-blue-50 text-blue-900' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {weatherInfo.icon === 'sunny' ? '☀️' :
                             weatherInfo.icon === 'rainy' ? '🌧️' :
                             weatherInfo.icon === 'cloudy' ? '☁️' :
                             weatherInfo.icon === 'snowy' ? '❄️' :
                             weatherInfo.icon === 'stormy' ? '⛈️' : '🌤️'}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{weatherInfo.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {Math.round(day.precipitation_probability)}% rain
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <span className="text-lg font-bold">
                            {formatTemperature(day.temperature.max, isCelsius)}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            {formatTemperature(day.temperature.min, isCelsius)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                          <Wind className="h-3 w-3" />
                          {Math.round(day.wind_speed)} km/h
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            
            {selectedDayData && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-lg">
                    {selectedDay === 0 ? 'Today' : formatDate(selectedDayData.date)} Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4 text-orange-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Avg Temp</p>
                        <p className="font-medium">{formatTemperature(selectedDayData.temperature.avg, isCelsius)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Humidity</p>
                        <p className="font-medium">{Math.round(selectedDayData.humidity)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4 text-gray-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Wind</p>
                        <p className="font-medium">
                          {Math.round(selectedDayData.wind_speed)} km/h {getWindDirection(selectedDayData.wind_direction)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Gauge className="h-4 w-4 text-purple-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Pressure</p>
                        <p className="font-medium">{Math.round(selectedDayData.pressure)} hPa</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Cloud className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-muted-foreground">Cloud Cover</p>
                        <p className="font-medium">{Math.round(selectedDayData.cloud_cover)}%</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4 text-green-500" />
                      <div>
                        <p className="text-xs text-muted-foreground">Visibility</p>
                        <p className="font-medium">{Math.round(selectedDayData.visibility / 1000)} km</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Droplets className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="text-xs text-muted-foreground">Precipitation</p>
                        <p className="font-medium">{selectedDayData.precipitation.toFixed(1)} mm</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="hourly" className="space-y-4">
            {selectedDayData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Hourly Forecast - {selectedDay === 0 ? 'Today' : formatDate(selectedDayData.date)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-64">
                    <div className="space-y-2">
                      {selectedDayData.hourly_data.time.map((time, index) => {
                        const weatherInfo = getWeatherInfo(selectedDayData.hourly_data.weather_code[index])
                        
                        return (
                          <div key={time} className="flex items-center justify-between p-2 rounded border">
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-medium min-w-[50px]">
                                {formatTime(time)}
                              </span>
                              <span className="text-xs">
                                {weatherInfo.icon === 'sunny' ? '☀️' :
                                 weatherInfo.icon === 'rainy' ? '🌧️' :
                                 weatherInfo.icon === 'cloudy' ? '☁️' :
                                 weatherInfo.icon === 'snowy' ? '❄️' :
                                 weatherInfo.icon === 'stormy' ? '⛈️' : '🌤️'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {weatherInfo.description}
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-4 text-sm">
                              <span className="font-medium">
                                {formatTemperature(selectedDayData.hourly_data.temperature[index], isCelsius)}
                              </span>
                              <span className="text-muted-foreground">
                                {Math.round(selectedDayData.hourly_data.humidity[index])}%
                              </span>
                              <span className="text-muted-foreground">
                                {Math.round(selectedDayData.hourly_data.wind_speed[index])} km/h
                              </span>
                              {selectedDayData.hourly_data.precipitation[index] > 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  {selectedDayData.hourly_data.precipitation[index].toFixed(1)}mm
                                </Badge>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
