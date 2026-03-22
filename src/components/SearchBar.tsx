import { useState, useRef, useEffect } from 'react'
import type { ItunesTrack } from '../hooks/useItunesSearch'
import { getArtworkUrl } from '../hooks/useItunesSearch'

interface SearchBarProps {
  query: string
  onQueryChange: (q: string) => void
  results: ItunesTrack[]
  isLoading: boolean
  onSelect: (track: ItunesTrack) => void
}

export function SearchBar({
  query,
  onQueryChange,
  results,
  isLoading,
  onSelect,
}: SearchBarProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setOpen(results.length > 0 || isLoading)
  }, [results, isLoading])

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (track: ItunesTrack) => {
    onSelect(track)
    setOpen(false)
    onQueryChange(track.trackName)
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      {/* Input */}
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-xl border"
        style={{
          background: 'white',
          borderColor: 'hsl(var(--border))',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        }}
      >
        <svg
          className="shrink-0 opacity-40"
          width={15}
          height={15}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <circle cx={11} cy={11} r={8} />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search for a song or artist…"
          className="flex-1 text-sm bg-transparent outline-none placeholder:text-muted-foreground"
          style={{ fontFamily: 'var(--font-sans)' }}
        />
        {isLoading && (
          <svg
            className="shrink-0 animate-spin opacity-40"
            width={14}
            height={14}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        )}
        {query && !isLoading && (
          <button
            onClick={() => { onQueryChange(''); setOpen(false) }}
            className="shrink-0 opacity-40 hover:opacity-70 transition-opacity"
            aria-label="Clear"
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Dropdown */}
      {open && results.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 mt-1.5 rounded-xl border overflow-hidden z-50 animate-fade-in"
          style={{
            background: 'white',
            borderColor: 'hsl(var(--border))',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            maxHeight: 320,
            overflowY: 'auto',
          }}
        >
          {results.map(track => (
            <button
              key={track.trackId}
              onClick={() => handleSelect(track)}
              className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-secondary transition-colors text-left"
            >
              <img
                src={getArtworkUrl(track.artworkUrl100, 60)}
                alt={track.collectionName}
                className="w-9 h-9 rounded object-cover shrink-0"
                style={{ border: '1px solid hsl(var(--border))' }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate leading-tight">
                  {track.trackName}
                </p>
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  {track.artistName} · {track.collectionName}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
