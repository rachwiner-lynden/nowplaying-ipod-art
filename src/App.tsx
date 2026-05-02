import { useState, useEffect, useRef } from 'react'
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { IpodClassic } from './components/IpodClassic'
import { Discman } from './components/Discman'
import { CdShelf } from './components/CdShelf'
import { SearchBar } from './components/SearchBar'
import { useItunesSearch } from './hooks/useItunesSearch'
import { useAudioPlayer } from './hooks/useAudioPlayer'
import type { ItunesTrack } from './hooks/useItunesSearch'

const FLOATIES = [
  { symbol: '♪', top: '8%', left: '5%', size: 28, delay: '0s', anim: 'animate-float', opacity: 0.18 },
  { symbol: '♫', top: '15%', right: '7%', size: 36, delay: '0.8s', anim: 'animate-float2', opacity: 0.15 },
  { symbol: '✦', top: '30%', left: '3%', size: 20, delay: '1.2s', anim: 'animate-twinkle', opacity: 0.28 },
  { symbol: '★', top: '55%', right: '4%', size: 22, delay: '0.4s', anim: 'animate-twinkle', opacity: 0.22 },
  { symbol: '♩', top: '72%', left: '8%', size: 24, delay: '2s', anim: 'animate-float3', opacity: 0.18 },
  { symbol: '✿', top: '85%', right: '10%', size: 26, delay: '1.5s', anim: 'animate-float', opacity: 0.16 },
  { symbol: '♬', top: '40%', right: '2%', size: 30, delay: '0.6s', anim: 'animate-float2', opacity: 0.14 },
  { symbol: '✦', top: '65%', left: '2%', size: 16, delay: '2.5s', anim: 'animate-twinkle', opacity: 0.24 },
  { symbol: '★', top: '90%', left: '15%', size: 18, delay: '1.8s', anim: 'animate-twinkle', opacity: 0.20 },
  { symbol: '♪', top: '20%', left: '48%', size: 20, delay: '3s', anim: 'animate-float3', opacity: 0.10 },
] as const

function FloatingDecorations() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {FLOATIES.map((f, i) => (
        <span
          key={i}
          className={f.anim}
          style={{
            position: 'absolute',
            top: f.top,
            ...(('left' in f) ? { left: (f as any).left } : {}),
            ...(('right' in f) ? { right: (f as any).right } : {}),
            fontSize: f.size,
            opacity: f.opacity,
            animationDelay: f.delay,
            color: ['hsl(330,80%,65%)', 'hsl(280,70%,65%)', 'hsl(200,70%,60%)', 'hsl(140,60%,55%)'][i % 4],
            userSelect: 'none',
          }}
        >
          {f.symbol}
        </span>
      ))}
    </div>
  )
}

const PLAYERS = [
  { id: 'ipod', label: 'iPod Classic', emoji: '🎵' },
  { id: 'discman', label: 'Discman', emoji: '💿' },
]

export default function App() {
  const [query, setQuery] = useState('')
  const [currentTrack, setCurrentTrack] = useState<ItunesTrack | null>(null)
  const [searchHistory, setSearchHistory] = useState<ItunesTrack[]>([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [activePlayer, setActivePlayer] = useState(0)
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [draggedTrack, setDraggedTrack] = useState<ItunesTrack | null>(null)

  const { results, isLoading, search, clear } = useItunesSearch()
  const audio = useAudioPlayer()
  const prevTrackIdRef = useRef<number | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    setDraggedTrack(null)
    const { over, active } = event
    if (over?.id === 'discman') {
      const track = active.data.current?.track as ItunesTrack | undefined
      if (track) {
        // Scroll to Discman player if not already there
        scrollToPlayer(1)
        handleSelect(track)
      }
    }
  }

  const handleDragStart = (event: any) => {
    setDraggedTrack(event.active.data.current?.track ?? null)
  }

  useEffect(() => {
    if (query.trim()) search(query)
    else clear()
  }, [query, search, clear])

  // Sync audio with play state
  useEffect(() => {
    if (!currentTrack?.previewUrl) return
    if (isPlaying) {
      if (prevTrackIdRef.current !== currentTrack.trackId) {
        audio.play(currentTrack.previewUrl)
        prevTrackIdRef.current = currentTrack.trackId
      } else {
        audio.resume()
      }
    } else {
      audio.pause()
    }
  }, [isPlaying, currentTrack, audio])

  const handleSelect = (track: ItunesTrack) => {
    setCurrentTrack(track)
    setIsPlaying(true)
    prevTrackIdRef.current = track.trackId
    if (track.previewUrl) audio.play(track.previewUrl)
    setSearchHistory(prev => {
      const filtered = prev.filter(t => t.trackId !== track.trackId)
      const next = [track, ...filtered]
      setHistoryIndex(0)
      return next
    })
  }

  const handlePlayPause = () => setIsPlaying(prev => !prev)

  const handlePrev = () => {
    const newIndex = historyIndex + 1
    if (newIndex < searchHistory.length) {
      const track = searchHistory[newIndex]
      setHistoryIndex(newIndex)
      setCurrentTrack(track)
      setIsPlaying(true)
      prevTrackIdRef.current = track.trackId
      if (track.previewUrl) audio.play(track.previewUrl)
    }
  }

  const handleNext = () => {
    const newIndex = historyIndex - 1
    if (newIndex >= 0) {
      const track = searchHistory[newIndex]
      setHistoryIndex(newIndex)
      setCurrentTrack(track)
      setIsPlaying(true)
      prevTrackIdRef.current = track.trackId
      if (track.previewUrl) audio.play(track.previewUrl)
    }
  }

  const handleMenuPress = () => {
    setCurrentTrack(null)
    setIsPlaying(false)
    prevTrackIdRef.current = null
    audio.stop()
    setQuery('')
    clear()
  }

  // Scroll snapping: detect which player is in view
  const handleScroll = () => {
    const el = scrollContainerRef.current
    if (!el) return
    const index = Math.round(el.scrollLeft / el.offsetWidth)
    setActivePlayer(index)
  }

  const scrollToPlayer = (index: number) => {
    const el = scrollContainerRef.current
    if (!el) return
    el.scrollTo({ left: index * el.offsetWidth, behavior: 'smooth' })
    setActivePlayer(index)
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12 relative"
      style={{
        background: `
          radial-gradient(ellipse 120% 60% at 20% 0%, hsl(340 80% 93%) 0%, transparent 55%),
          radial-gradient(ellipse 100% 70% at 80% 10%, hsl(280 70% 92%) 0%, transparent 55%),
          radial-gradient(ellipse 80% 60% at 50% 100%, hsl(200 70% 93%) 0%, transparent 60%),
          hsl(300 60% 97%)
        `,
      }}
    >
      <FloatingDecorations />

      <div className="relative w-full max-w-3xl" style={{ zIndex: 2 }}>
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1
            className="text-5xl mb-3"
            style={{
              fontFamily: "'Pacifico', cursive",
              background: 'linear-gradient(135deg, hsl(330,80%,60%), hsl(280,70%,60%), hsl(200,70%,55%))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            NowPlaying
          </h1>
          <p style={{ color: 'hsl(300 20% 50%)', fontFamily: 'var(--font-sans)', fontSize: 15 }}>
            ✨ Search a song. Pick your player. ✨
          </p>
        </div>

        {/* Layout */}
        <div className="flex flex-col lg:flex-row items-center lg:items-start gap-10 w-full">
          {/* Player carousel */}
          <div className="flex flex-col items-center gap-3 animate-fade-in" style={{ animationDelay: '0.1s', flexShrink: 0 }}>

            {/* Pill switcher */}
            <div
              className="flex gap-1 p-1 rounded-full"
              style={{ background: 'rgba(255,255,255,0.6)', backdropFilter: 'blur(8px)', border: '1px solid hsl(300 30% 88%)' }}
            >
              {PLAYERS.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => scrollToPlayer(i)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: activePlayer === i ? 'linear-gradient(135deg, hsl(330,80%,65%), hsl(280,70%,65%))' : 'transparent',
                    color: activePlayer === i ? 'white' : 'hsl(300 20% 50%)',
                    fontFamily: 'var(--font-sans)',
                    boxShadow: activePlayer === i ? '0 2px 8px rgba(180,80,200,0.3)' : 'none',
                  }}
                >
                  <span>{p.emoji}</span>
                  <span>{p.label}</span>
                </button>
              ))}
            </div>

            {/* Scroll container */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              style={{
                display: 'flex',
                width: 260,
                overflowX: 'scroll',
                scrollSnapType: 'x mandatory',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
              className="[-webkit-scrollbar]:hidden"
            >
              {/* iPod slide */}
              <div style={{ minWidth: 260, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '4px 20px 4px' }}>
                <div className={isPlaying && activePlayer === 0 ? 'animate-ipod-bounce' : ''}>
                  <IpodClassic
                    track={currentTrack}
                    isPlaying={isPlaying}
                    progress={audio.progress}
                    onPlayPause={handlePlayPause}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onMenuPress={handleMenuPress}
                  />
                </div>
                <p className="text-xs text-center" style={{ color: 'hsl(300 20% 55%)', fontFamily: 'var(--font-mono)' }}>
                  {currentTrack ? '🎡 use wheel for history' : '🔍 search to start'}
                </p>
              </div>

              {/* Discman slide */}
              <div style={{ minWidth: 260, scrollSnapAlign: 'start', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '4px 10px 4px' }}>
                <div className={isPlaying && activePlayer === 1 ? 'animate-ipod-bounce' : ''}>
                  <Discman
                    track={currentTrack}
                    isPlaying={isPlaying}
                    progress={audio.progress}
                    onPlayPause={handlePlayPause}
                    onPrev={handlePrev}
                    onNext={handleNext}
                    onStop={handleMenuPress}
                  />
                </div>
                <p className="text-xs text-center" style={{ color: 'hsl(280 20% 55%)', fontFamily: 'var(--font-mono)' }}>
                  {currentTrack ? '💿 disc spinning...' : '🔍 search a song first'}
                </p>

                {/* CD Shelf */}
                {searchHistory.length > 0 && (
                  <CdShelf
                    tracks={searchHistory}
                    activeTrackId={currentTrack?.trackId ?? null}
                  />
                )}
              </div>
            </div>

          </div>

          {/* Right panel */}
          <div
            className="flex flex-col gap-5 flex-1 w-full max-w-sm animate-fade-in"
            style={{ animationDelay: '0.2s' }}
          >
            {/* Search */}
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-widest mb-2"
                style={{ color: 'hsl(300 20% 55%)', fontFamily: 'var(--font-sans)' }}
              >
                🔮 Find a Song
              </p>
              <SearchBar
                query={query}
                onQueryChange={setQuery}
                results={results}
                isLoading={isLoading}
                onSelect={handleSelect}
              />
            </div>

            {/* Current track */}
            {currentTrack && (
              <div
                className="rounded-2xl p-[3px] animate-fade-in"
                style={{
                  background: isPlaying
                    ? 'linear-gradient(135deg, hsl(330,80%,75%), hsl(280,70%,78%), hsl(200,70%,78%), hsl(140,60%,76%))'
                    : 'linear-gradient(135deg, hsl(330,60%,88%), hsl(280,55%,88%))',
                  boxShadow: isPlaying ? '0 4px 24px rgba(200,100,180,0.2)' : 'none',
                }}
              >
                <div
                  className="rounded-[14px] p-3 flex items-start gap-3"
                  style={{ background: 'white' }}
                >
                  <img
                    src={currentTrack.artworkUrl100.replace('100x100bb', '120x120bb')}
                    alt={currentTrack.collectionName}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                    style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.15)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <p
                      className="font-bold text-sm leading-tight truncate"
                      style={{ color: 'hsl(300 20% 20%)' }}
                    >
                      {currentTrack.trackName}
                    </p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'hsl(300 15% 50%)' }}>
                      {currentTrack.artistName}
                    </p>
                    <p className="text-xs truncate" style={{ color: 'hsl(300 10% 60%)' }}>
                      {currentTrack.collectionName}
                    </p>
                    <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-mono"
                        style={{ background: 'hsl(280 60% 93%)', color: 'hsl(280 40% 40%)' }}
                      >
                        {currentTrack.primaryGenreName}
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-mono"
                        style={{
                          background: isPlaying ? 'hsl(330 70% 93%)' : 'hsl(300 20% 93%)',
                          color: isPlaying ? 'hsl(330 60% 45%)' : 'hsl(300 15% 50%)',
                        }}
                      >
                        {isPlaying ? '♪ playing' : '⏸ paused'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* History */}
            {searchHistory.length > 1 && (
              <div>
                <p
                  className="text-xs font-semibold uppercase tracking-widest mb-2"
                  style={{ color: 'hsl(300 20% 55%)', fontFamily: 'var(--font-sans)' }}
                >
                  🎶 History
                </p>
                <div className="flex flex-col gap-1">
                  {searchHistory.slice(0, 5).map((track, i) => {
                    const active = currentTrack?.trackId === track.trackId
                    return (
                      <button
                        key={track.trackId}
                        onClick={() => {
                          setCurrentTrack(track)
                          setHistoryIndex(i)
                          setIsPlaying(true)
                          prevTrackIdRef.current = track.trackId
                          if (track.previewUrl) audio.play(track.previewUrl)
                        }}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all text-left w-full"
                        style={{
                          background: active ? 'hsl(300 50% 94%)' : 'transparent',
                          border: active ? '1px solid hsl(300 40% 85%)' : '1px solid transparent',
                        }}
                        onMouseEnter={e => {
                          if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'hsl(300 40% 96%)'
                        }}
                        onMouseLeave={e => {
                          if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
                        }}
                      >
                        <img
                          src={track.artworkUrl100.replace('100x100bb', '50x50bb')}
                          alt=""
                          className="w-7 h-7 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate" style={{ color: 'hsl(300 20% 25%)' }}>
                            {track.trackName}
                          </p>
                          <p className="text-[10px] truncate" style={{ color: 'hsl(300 15% 50%)' }}>
                            {track.artistName}
                          </p>
                        </div>
                        {active && isPlaying && (
                          <span
                            className="ml-auto text-[12px] shrink-0 animate-spin-slow"
                            style={{ color: 'hsl(330 70% 60%)' }}
                          >
                            ✦
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

      {/* Drag overlay — ghost of the CD case being dragged */}
      <DragOverlay dropAnimation={null}>
        {draggedTrack ? (
          <div style={{ opacity: 0.92, transform: 'rotate(4deg) scale(1.1)', cursor: 'grabbing', position: 'relative', width: 52, height: 52 }}>
            <div style={{ width: 52, height: 52, borderRadius: 3, overflow: 'hidden', boxShadow: '0 16px 40px rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.3)', position: 'relative' }}>
              <img
                src={draggedTrack.artworkUrl100.replace('100x100bb', '80x80bb')}
                alt={draggedTrack.trackName}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(255,255,255,0.22) 0%, transparent 55%)', pointerEvents: 'none' }} />
            </div>
          </div>
        ) : null}
      </DragOverlay>

        {/* Footer */}
        <p
          className="mt-16 text-xs text-center"
          style={{ color: 'hsl(300 15% 62%)', fontFamily: 'var(--font-mono)' }}
        >
          Made with ♡ & nostalgia · iTunes Search API · {new Date().getFullYear()}
        </p>
      </div>
    </div>
    </DndContext>
  )
}
