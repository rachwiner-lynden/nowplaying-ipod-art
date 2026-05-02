import { useDroppable } from '@dnd-kit/core'
import type { ItunesTrack } from '../hooks/useItunesSearch'
import { CdCase } from './CdCase'

interface CdShelfProps {
  tracks: ItunesTrack[]
  activeTrackId: number | null
}

export function CdShelf({ tracks, activeTrackId }: CdShelfProps) {
  // The shelf itself is also a droppable (dropping back returns case)
  const { setNodeRef: setShelfRef } = useDroppable({ id: 'shelf' })

  if (tracks.length === 0) return null

  return (
    <div style={{ width: '100%', maxWidth: 300, marginTop: 16 }}>
      {/* Section label */}
      <p
        style={{
          fontSize: 9,
          fontFamily: 'var(--font-mono)',
          color: 'hsl(280 25% 55%)',
          textTransform: 'uppercase',
          letterSpacing: '0.15em',
          marginBottom: 8,
          paddingLeft: 4,
        }}
      >
        💿 your collection — drag to player
      </p>

      {/* Wooden shelf board */}
      <div
        ref={setShelfRef}
        style={{
          position: 'relative',
          padding: '10px 12px 0',
          borderRadius: '6px 6px 4px 4px',
          background: 'linear-gradient(180deg, hsl(30 50% 40%) 0%, hsl(28 45% 33%) 100%)',
          boxShadow: '0 4px 0 hsl(28 40% 25%), 0 6px 16px rgba(0,0,0,0.25)',
        }}
      >
        {/* Wood grain lines */}
        {[15, 32, 50, 68].map(top => (
          <div
            key={top}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top,
              height: 1,
              background: 'rgba(0,0,0,0.08)',
              pointerEvents: 'none',
            }}
          />
        ))}

        {/* CD cases row */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 10,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
          className="[-webkit-scrollbar]:hidden"
        >
          {tracks.map((track, i) => (
            <CdCase
              key={track.trackId}
              track={track}
              isActive={track.trackId === activeTrackId}
              index={i}
            />
          ))}
        </div>

        {/* Shelf lip / front edge */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 6,
            borderRadius: '0 0 4px 4px',
            background: 'linear-gradient(180deg, hsl(28 40% 28%) 0%, hsl(28 35% 22%) 100%)',
          }}
        />
      </div>
    </div>
  )
}
