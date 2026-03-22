import { useEffect, useRef } from 'react'
import type { ItunesTrack } from '../hooks/useItunesSearch'
import { getArtworkUrl } from '../hooks/useItunesSearch'

interface IpodScreenProps {
  track: ItunesTrack | null
  isPlaying: boolean
  progress: number
}

function SongTicker({ text }: { text: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLSpanElement>(null)
  const isLong = text.length > 18

  return (
    <div ref={containerRef} className="ticker-wrapper w-full">
      <span
        ref={textRef}
        className={`inline-block text-[10px] font-mono font-bold tracking-tight ${
          isLong ? 'animate-ticker' : ''
        }`}
        style={{ color: 'hsl(var(--ipod-screen-text))' }}
      >
        {text}
      </span>
    </div>
  )
}

export function IpodScreen({ track, isPlaying, progress }: IpodScreenProps) {
  const artworkUrl = track ? getArtworkUrl(track.artworkUrl100, 300) : null

  return (
    <div
      className="w-full h-full flex flex-col overflow-hidden rounded-sm"
      style={{ background: 'hsl(var(--ipod-screen-bg))' }}
    >
      {track ? (
        <div className="flex flex-col h-full animate-screen-on">
          {/* Status bar */}
          <div
            className="flex items-center justify-between px-2 py-0.5 shrink-0"
            style={{ background: 'hsl(210 30% 25%)' }}
          >
            <span className="text-[8px] font-mono" style={{ color: 'hsl(var(--ipod-screen-text))' }}>
              Now Playing
            </span>
            {isPlaying && (
              <span className="text-[8px] font-mono" style={{ color: 'hsl(var(--ipod-screen-text))' }}>
                ♪
              </span>
            )}
          </div>

          {/* Album art */}
          <div className="flex-1 flex items-center justify-center p-2 min-h-0">
            {artworkUrl ? (
              <img
                key={artworkUrl}
                src={artworkUrl}
                alt={track.collectionName}
                className="w-full h-full object-cover rounded-sm animate-album-art-in"
                style={{ maxHeight: '100%' }}
              />
            ) : (
              <div
                className="w-full h-full rounded-sm flex items-center justify-center"
                style={{ background: 'hsl(210 20% 22%)' }}
              >
                <span className="text-2xl">♪</span>
              </div>
            )}
          </div>

          {/* Track info */}
          <div
            className="px-2 pt-1 pb-1.5 shrink-0 border-t"
            style={{
              background: 'hsl(210 25% 18%)',
              borderColor: 'hsl(210 20% 30%)',
            }}
          >
            <SongTicker text={track.trackName} />
            <p
              className="text-[9px] font-mono truncate mt-0.5"
              style={{ color: 'hsl(var(--ipod-screen-text) / 0.7)' }}
            >
              {track.artistName}
            </p>

            {/* Progress bar */}
            <div
              className="mt-1.5 h-0.5 rounded-full overflow-hidden"
              style={{ background: 'hsl(210 20% 35%)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  background: 'hsl(var(--ipod-screen-text))',
                  width: `${Math.max(progress * 100, isPlaying ? 2 : 0)}%`,
                }}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Idle screen */
        <div className="flex flex-col items-center justify-center h-full gap-1">
          <div
            className="text-3xl opacity-30"
            style={{ color: 'hsl(var(--ipod-screen-text))' }}
          >
            ♫
          </div>
          <p
            className="text-[9px] font-mono opacity-40 text-center px-2"
            style={{ color: 'hsl(var(--ipod-screen-text))' }}
          >
            Search for a song
          </p>
        </div>
      )}
    </div>
  )
}
