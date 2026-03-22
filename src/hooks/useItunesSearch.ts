import { useState, useCallback, useRef } from 'react'

export interface ItunesTrack {
  trackId: number
  trackName: string
  artistName: string
  collectionName: string
  artworkUrl100: string
  artworkUrl600: string
  previewUrl?: string
  primaryGenreName: string
  releaseDate: string
}

export interface SearchState {
  results: ItunesTrack[]
  isLoading: boolean
  error: string | null
}

export function useItunesSearch() {
  const [state, setState] = useState<SearchState>({
    results: [],
    isLoading: false,
    error: null,
  })

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setState({ results: [], isLoading: false, error: null })
      return
    }

    // Debounce
    if (debounceTimer.current) clearTimeout(debounceTimer.current)

    debounceTimer.current = setTimeout(async () => {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      try {
        const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=8&media=music`
        const response = await fetch(url)
        if (!response.ok) throw new Error('Search failed')
        const data = await response.json()
        setState({
          results: data.results as ItunesTrack[],
          isLoading: false,
          error: null,
        })
      } catch (err) {
        setState({
          results: [],
          isLoading: false,
          error: 'Could not fetch results. Try again.',
        })
      }
    }, 350)
  }, [])

  const clear = useCallback(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current)
    setState({ results: [], isLoading: false, error: null })
  }, [])

  return { ...state, search, clear }
}

// Get high-res artwork (replace 100x100 with desired size)
export function getArtworkUrl(url: string, size: number = 600): string {
  return url.replace('100x100bb', `${size}x${size}bb`)
}
