import { IpodScreen } from './IpodScreen'
import type { ItunesTrack } from '../hooks/useItunesSearch'

interface IpodClassicProps {
  track: ItunesTrack | null
  isPlaying: boolean
  progress: number
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onMenuPress: () => void
}

export function IpodClassic({
  track,
  isPlaying,
  progress,
  onPlayPause,
  onPrev,
  onNext,
  onMenuPress,
}: IpodClassicProps) {
  return (
    <div
      className="relative select-none"
      style={{ width: 220, fontFamily: 'var(--font-mono)' }}
    >
      {/* Main body */}
      <div
        className="relative ipod-gloss rounded-[36px] shadow-2xl"
        style={{
          background: 'linear-gradient(170deg, hsl(340 50% 99%) 0%, hsl(300 20% 95%) 60%, hsl(0 0% 91%) 100%)',
          boxShadow: `
            0 0 0 1.5px hsl(330 60% 88%),
            0 20px 60px rgba(180,100,150,0.22),
            0 4px 16px rgba(0,0,0,0.10),
            inset 0 1px 0 rgba(255,255,255,0.95),
            inset 0 -1px 0 rgba(0,0,0,0.05)
          `,
          padding: '14px 14px 20px',
        }}
      >
        {/* Chrome rim */}
        <div
          className="absolute inset-0 rounded-[28px] pointer-events-none"
          style={{
            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.12)',
          }}
        />

        {/* Screen area */}
        <div
          className="relative rounded-[6px] overflow-hidden"
          style={{
            height: 120,
            background: 'hsl(var(--ipod-screen-bg))',
            boxShadow: `
              inset 0 2px 8px rgba(0,0,0,0.5),
              0 1px 0 rgba(255,255,255,0.6)
            `,
            border: '2px solid hsl(0 0% 70%)',
          }}
        >
          <IpodScreen track={track} isPlaying={isPlaying} progress={progress} />
        </div>

        {/* Gap between screen and wheel */}
        <div className="h-4" />

        {/* Click wheel */}
        <ClickWheel
          isPlaying={isPlaying}
          onPlayPause={onPlayPause}
          onPrev={onPrev}
          onNext={onNext}
          onMenuPress={onMenuPress}
        />
      </div>

      {/* Bottom dock connector area */}
      <div
        className="mx-auto mt-1 rounded-b-lg"
        style={{
          width: 60,
          height: 6,
          background: 'linear-gradient(to bottom, hsl(0 0% 75%), hsl(0 0% 68%))',
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
        }}
      />
    </div>
  )
}

function ClickWheel({
  isPlaying,
  onPlayPause,
  onPrev,
  onNext,
  onMenuPress,
}: {
  isPlaying: boolean
  onPlayPause: () => void
  onPrev: () => void
  onNext: () => void
  onMenuPress: () => void
}) {
  const size = 148

  return (
    <div
      className="relative mx-auto"
      style={{
        width: size,
        height: size,
      }}
    >
      {/* Outer wheel */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(145deg, hsl(0 0% 92%) 0%, hsl(0 0% 82%) 100%)',
          boxShadow: `
            0 4px 16px rgba(0,0,0,0.3),
            inset 0 1px 0 rgba(255,255,255,0.8),
            inset 0 -1px 0 rgba(0,0,0,0.1)
          `,
        }}
      />

      {/* Directional segments — top, right, bottom, left */}
      {/* MENU - top */}
      <button
        onClick={onMenuPress}
        className="ipod-wheel-button absolute top-0 left-1/2 -translate-x-1/2 flex items-start justify-center"
        style={{ width: 60, height: 44, paddingTop: 10 }}
        aria-label="Menu"
      >
        <span
          className="text-[9px] font-bold tracking-widest uppercase"
          style={{ color: 'hsl(0 0% 35%)' }}
        >
          MENU
        </span>
      </button>

      {/* Play/Pause - bottom */}
      <button
        onClick={onPlayPause}
        className="ipod-wheel-button absolute bottom-0 left-1/2 -translate-x-1/2 flex items-end justify-center"
        style={{ width: 60, height: 44, paddingBottom: 10 }}
        aria-label={isPlaying ? 'Pause' : 'Play'}
      >
        <span style={{ color: 'hsl(0 0% 35%)', fontSize: 13 }}>
          {isPlaying ? '⏸' : '▶'}
        </span>
      </button>

      {/* Prev - left */}
      <button
        onClick={onPrev}
        className="ipod-wheel-button absolute left-0 top-1/2 -translate-y-1/2 flex items-center justify-start"
        style={{ width: 44, height: 60, paddingLeft: 10 }}
        aria-label="Previous"
      >
        <span style={{ color: 'hsl(0 0% 35%)', fontSize: 13 }}>⏮</span>
      </button>

      {/* Next - right */}
      <button
        onClick={onNext}
        className="ipod-wheel-button absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-end"
        style={{ width: 44, height: 60, paddingRight: 10 }}
        aria-label="Next"
      >
        <span style={{ color: 'hsl(0 0% 35%)', fontSize: 13 }}>⏭</span>
      </button>

      {/* Center button */}
      <div
        className="absolute inset-0 m-auto rounded-full ipod-wheel-button flex items-center justify-center"
        style={{
          width: 52,
          height: 52,
          background: 'linear-gradient(145deg, hsl(0 0% 98%) 0%, hsl(0 0% 88%) 100%)',
          boxShadow: `
            0 2px 8px rgba(0,0,0,0.25),
            inset 0 1px 0 rgba(255,255,255,0.9),
            inset 0 -1px 0 rgba(0,0,0,0.06)
          `,
          border: '1px solid rgba(0,0,0,0.08)',
        }}
        onClick={onPlayPause}
        role="button"
        aria-label="Select"
      />
    </div>
  )
}
