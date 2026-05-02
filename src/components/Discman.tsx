import { useDroppable } from '@dnd-kit/core'
import type { ItunesTrack } from '../hooks/useItunesSearch'
import { getArtworkUrl } from '../hooks/useItunesSearch'

interface DiscmanProps {
  track: ItunesTrack | null
  isPlaying: boolean
  progress: number
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onStop: () => void
}

export function Discman({ track, isPlaying, progress, onPlayPause, onPrev, onNext, onStop }: DiscmanProps) {
  const artworkUrl = track ? getArtworkUrl(track.artworkUrl100, 300) : null
  const { setNodeRef, isOver } = useDroppable({ id: 'discman' })

  return (
    <div
      ref={setNodeRef}
      className="relative select-none"
      style={{ width: 240, fontFamily: 'var(--font-mono)' }}
    >
      {/* Drop hint */}
      {isOver && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '3px dashed hsl(280 70% 65%)',
            background: 'hsla(280,70%,65%,0.1)',
            zIndex: 20,
            pointerEvents: 'none',
            animation: 'twinkle 0.8s ease-in-out infinite',
          }}
        />
      )}

      {/* Main body — round disc player shape */}
      <div
        className="relative rounded-[50%] ipod-gloss"
        style={{
          width: 240,
          height: 240,
          background: 'linear-gradient(145deg, hsl(280 40% 96%) 0%, hsl(260 30% 88%) 60%, hsl(240 25% 82%) 100%)',
          boxShadow: isOver
            ? `0 0 0 3px hsl(280 70% 65%), 0 20px 60px rgba(140,80,200,0.45), 0 6px 20px rgba(0,0,0,0.12), inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -2px 0 rgba(0,0,0,0.06)`
            : `0 0 0 2px hsl(280 50% 84%), 0 20px 60px rgba(140,80,200,0.25), 0 6px 20px rgba(0,0,0,0.12), inset 0 2px 0 rgba(255,255,255,0.9), inset 0 -2px 0 rgba(0,0,0,0.06)`,
          transition: 'box-shadow 0.2s ease',
        }}
      >
        {/* Lid hinge line */}
        <div
          className="absolute left-0 right-0 top-[50%]"
          style={{
            height: 2,
            background: 'linear-gradient(to right, transparent, hsl(280 30% 78%) 20%, hsl(280 30% 78%) 80%, transparent)',
            transform: 'translateY(-1px)',
            zIndex: 3,
          }}
        />

        {/* Top half — transparent lid with reflection */}
        <div
          className="absolute top-0 left-0 right-0 rounded-t-full overflow-hidden"
          style={{
            height: '50%',
            background: 'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.04) 100%)',
            zIndex: 2,
            borderBottom: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          {/* Lid sheen */}
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 28,
              width: 80,
              height: 30,
              borderRadius: 40,
              background: 'rgba(255,255,255,0.22)',
              transform: 'rotate(-20deg)',
              filter: 'blur(6px)',
            }}
          />
        </div>

        {/* Disc / CD area — bottom half visible, full disc centered */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ zIndex: 1 }}
        >
          <DiscGraphic artworkUrl={artworkUrl} isPlaying={isPlaying} progress={progress} />
        </div>

        {/* Brand text */}
        <div
          className="absolute bottom-[28%] left-0 right-0 flex justify-center"
          style={{ zIndex: 4 }}
        >
          <span
            className="text-[8px] font-bold tracking-[0.25em] uppercase"
            style={{ color: 'hsl(280 30% 55%)' }}
          >
            DiscPlayer
          </span>
        </div>
      </div>

      {/* LCD strip below disc */}
      <div
        className="mt-3 rounded-xl px-3 py-2 mx-2"
        style={{
          background: 'linear-gradient(145deg, hsl(140 40% 20%) 0%, hsl(140 50% 15%) 100%)',
          boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.15)',
          border: '1.5px solid hsl(280 30% 72%)',
          minHeight: 40,
        }}
      >
        {track ? (
          <div className="flex flex-col gap-0.5">
            <p
              className="text-[9px] font-mono font-bold truncate"
              style={{ color: 'hsl(140 80% 55%)' }}
            >
              {track.trackName}
            </p>
            <p
              className="text-[8px] font-mono truncate"
              style={{ color: 'hsl(140 60% 40%)' }}
            >
              {track.artistName}
            </p>
            {/* LCD progress */}
            <div
              className="mt-1 h-[3px] rounded-full overflow-hidden"
              style={{ background: 'hsl(140 30% 20%)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  background: 'hsl(140 80% 55%)',
                  width: `${Math.max(progress * 100, isPlaying ? 2 : 0)}%`,
                }}
              />
            </div>
          </div>
        ) : (
          <p
            className="text-[9px] font-mono text-center"
            style={{ color: 'hsl(140 50% 35%)', lineHeight: '24px' }}
          >
            -- NO DISC --
          </p>
        )}
      </div>

      {/* Transport controls */}
      <div className="flex items-center justify-center gap-2 mt-3">
        <TransportButton onClick={onPrev} label="⏮" title="Previous" />
        <TransportButton onClick={onStop} label="■" title="Stop" />
        <TransportButton
          onClick={onPlayPause}
          label={isPlaying ? '⏸' : '▶'}
          title={isPlaying ? 'Pause' : 'Play'}
          primary
        />
        <TransportButton onClick={onNext} label="⏭" title="Next" />
      </div>
    </div>
  )
}

function TransportButton({
  onClick,
  label,
  title,
  primary = false,
}: {
  onClick: () => void
  label: string
  title: string
  primary?: boolean
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="ipod-wheel-button rounded-full flex items-center justify-center"
      style={{
        width: primary ? 40 : 32,
        height: primary ? 40 : 32,
        fontSize: primary ? 16 : 12,
        background: primary
          ? 'linear-gradient(145deg, hsl(280 60% 65%) 0%, hsl(280 50% 50%) 100%)'
          : 'linear-gradient(145deg, hsl(280 25% 90%) 0%, hsl(280 20% 80%) 100%)',
        color: primary ? 'white' : 'hsl(280 30% 40%)',
        boxShadow: primary
          ? '0 3px 10px rgba(140,80,200,0.4), inset 0 1px 0 rgba(255,255,255,0.3)'
          : '0 2px 6px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.8)',
        border: primary ? 'none' : '1px solid hsl(280 20% 75%)',
      }}
    >
      {label}
    </button>
  )
}

function DiscGraphic({
  artworkUrl,
  isPlaying,
  progress,
}: {
  artworkUrl: string | null
  isPlaying: boolean
  progress: number
}) {
  const size = 170

  return (
    <div
      className={isPlaying ? 'animate-spin-slow' : ''}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        position: 'relative',
        animationDuration: isPlaying ? '4s' : undefined,
      }}
    >
      {/* CD base — rainbow iridescent ring */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: artworkUrl
            ? 'transparent'
            : 'conic-gradient(from 0deg, hsl(330 80% 70%), hsl(280 70% 65%), hsl(220 70% 65%), hsl(170 60% 60%), hsl(100 60% 60%), hsl(50 80% 65%), hsl(20 80% 65%), hsl(330 80% 70%))',
          boxShadow: '0 2px 16px rgba(0,0,0,0.25)',
        }}
      />

      {/* Album art layer */}
      {artworkUrl && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            overflow: 'hidden',
          }}
        >
          <img
            src={artworkUrl}
            alt="album art"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {/* Iridescent overlay on art */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '50%',
              background: 'conic-gradient(from 0deg, hsla(330,80%,70%,0.3), hsla(220,70%,65%,0.3), hsla(100,60%,60%,0.3), hsla(20,80%,65%,0.3), hsla(330,80%,70%,0.3))',
              mixBlendMode: 'screen',
            }}
          />
        </div>
      )}

      {/* Groove rings */}
      {[0.72, 0.62, 0.52].map((r, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.12)',
            inset: `${(1 - r) * size * 0.5}px`,
          }}
        />
      ))}

      {/* Center hub — white plastic ring */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          margin: 'auto',
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, hsl(280 20% 97%) 0%, hsl(280 15% 88%) 100%)',
          boxShadow: '0 1px 4px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.9)',
          border: '1.5px solid rgba(0,0,0,0.08)',
        }}
      />

      {/* Center spindle hole */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          margin: 'auto',
          width: 10,
          height: 10,
          borderRadius: '50%',
          background: 'hsl(280 20% 65%)',
          boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.4)',
        }}
      />

      {/* Highlight sheen */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          left: 20,
          width: 60,
          height: 28,
          borderRadius: 30,
          background: 'rgba(255,255,255,0.22)',
          transform: 'rotate(-30deg)',
          filter: 'blur(8px)',
          pointerEvents: 'none',
        }}
      />
    </div>
  )
}
