"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Clock, ChevronDown } from "lucide-react"
import { WeatherThemedSpinner } from "./weather-themed-spinner"

interface SearchSectionProps {
  onSearch: (city: string) => void
  isLoading: boolean
  recentSearches: string[]
  onRecentSearch: (city: string) => void
}

export function SearchSection({ onSearch, isLoading, recentSearches, onRecentSearch }: SearchSectionProps) {
  const [city, setCity] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (city.trim()) {
      onSearch(city.trim())
      setShowDropdown(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSubmit(e)
    } else if (e.key === "Escape") {
      setShowDropdown(false)
    }
  }

  const handleRecentSearch = (searchCity: string) => {
    setCity(searchCity)
    onRecentSearch(searchCity)
    setShowDropdown(false)
  }

  return (
    <div className="w-full max-w-md mx-auto mb-8 relative" ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex-1 relative">
          <Input
            type="text"
            placeholder="Enter city name..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => recentSearches.length > 0 && setShowDropdown(true)}
            className="flex-1 bg-card border-border focus-glow pr-8 transition-all duration-300"
            disabled={isLoading}
          />
          {recentSearches.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 hover-lift"
              onClick={() => setShowDropdown(!showDropdown)}
              disabled={isLoading}
            >
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-300 ${showDropdown ? "rotate-180" : ""}`}
              />
            </Button>
          )}
        </div>
        <Button
          type="submit"
          disabled={isLoading || !city.trim()}
          className={`bg-primary hover:bg-primary/90 text-primary-foreground px-4 transition-all duration-200 button-press ${isLoading ? "pulse-search" : ""}`}
        >
          {isLoading ? (
            <WeatherThemedSpinner size="sm" className="text-primary-foreground" />
          ) : (
            <Search className="w-4 h-4" />
          )}
        </Button>
      </form>

      {showDropdown && recentSearches.length > 0 && (
        <div className="absolute top-full left-0 right-12 mt-1 bg-card border border-border rounded-md shadow-lg z-10 fade-in">
          <div className="p-2">
            <div className="flex items-center gap-2 px-2 py-1 text-sm text-muted-foreground">
              <Clock className="w-3 h-3" />
              Recent searches
            </div>
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => handleRecentSearch(search)}
                className="w-full text-left px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground rounded transition-all duration-200 hover-lift"
              >
                {search}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
