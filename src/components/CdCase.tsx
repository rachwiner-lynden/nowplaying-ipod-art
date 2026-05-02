import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import type { ItunesTrack } from '../hooks/useItunesSearch'

interface CdCaseProps {
  track: ItunesTrack
  isActive: boolean // currently loaded in Discman
  index: number
}

export function CdCase({ track, isActive, index }: CdCaseProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `cd-${track.trackId}`,
    data: { track },
  })

  const artUrl = track.artworkUrl100.replace('100x100bb', '80x80bb')

  // Slight random tilt per case based on index
  const tilt = (index % 3 === 0 ? -2 : index % 3 === 1 ? 0 : 1.5)

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      title={`${track.trackName} — drag to Discman to play`}
      style={{
        transform: isDragging
          ? `${CSS.Translate.toString(transform)} rotate(${tilt}deg) scale(1.08)`
          : `rotate(${tilt}deg)`,
        transition: isDragging ? 'none' : 'transform 0.15s ease, box-shadow 0.15s ease',
        zIndex: isDragging ? 100 : isActive ? 10 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.85 : 1,
        flexShrink: 0,
      }}
    >
      {/* Jewel case — 3-layer: back tray, disc hint, front lid */}
      <div
        style={{
          width: 52,
          height: 52,
          position: 'relative',
          borderRadius: 3,
          boxShadow: isDragging
            ? '0 16px 40px rgba(0,0,0,0.35)'
            : isActive
            ? '0 0 0 2px hsl(280 70% 60%), 0 6px 18px rgba(140,80,200,0.45)'
            : '0 3px 10px rgba(0,0,0,0.22)',
        }}
      >
        {/* Back tray — black */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 3,
            background: '#111',
          }}
        />

        {/* Album art */}
        <img
          src={artUrl}
          alt={track.trackName}
          draggable={false}
          style={{
            position: 'absolute',
            inset: 2,
            borderRadius: 2,
            objectFit: 'cover',
            width: 'calc(100% - 4px)',
            height: 'calc(100% - 4px)',
          }}
        />

        {/* Clear plastic lid overlay — subtle reflection */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 3,
            background: 'linear-gradient(160deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 55%)',
            border: '1px solid rgba(255,255,255,0.25)',
            pointerEvents: 'none',
          }}
        />

        {/* Active glow pulse */}
        {isActive && (
          <div
            style={{
              position: 'absolute',
              inset: -3,
              borderRadius: 5,
              border: '2px solid hsl(280 70% 65%)',
              opacity: 0.7,
              animation: 'twinkle 1.5s ease-in-out infinite',
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      {/* Spine label below case */}
      <div
        style={{
          marginTop: 3,
          width: 52,
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <p
          style={{
            fontSize: 7,
            fontFamily: 'var(--font-mono)',
            color: isActive ? 'hsl(280 70% 55%)' : 'hsl(300 15% 50%)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            fontWeight: isActive ? 700 : 400,
          }}
        >
          {track.trackName}
        </p>
      </div>
    </div>
  )
}
