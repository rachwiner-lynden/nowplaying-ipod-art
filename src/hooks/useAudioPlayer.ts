import { useRef, useEffect, useCallback, useState } from 'react'

export function useAudioPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [progress, setProgress] = useState(0) // 0-1
  const [duration, setDuration] = useState(0)

  // Create audio element once
  useEffect(() => {
    const audio = new Audio()
    audio.volume = 0.8
    audioRef.current = audio

    const onTimeUpdate = () => {
      if (audio.duration) {
        setProgress(audio.currentTime / audio.duration)
      }
    }
    const onLoadedMetadata = () => setDuration(audio.duration)
    const onEnded = () => setProgress(1)

    audio.addEventListener('timeupdate', onTimeUpdate)
    audio.addEventListener('loadedmetadata', onLoadedMetadata)
    audio.addEventListener('ended', onEnded)

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate)
      audio.removeEventListener('loadedmetadata', onLoadedMetadata)
      audio.removeEventListener('ended', onEnded)
      audio.pause()
      audio.src = ''
    }
  }, [])

  const play = useCallback((url: string) => {
    const audio = audioRef.current
    if (!audio) return

    // If same URL, just resume
    if (audio.src === url && audio.paused) {
      audio.play().catch(() => {})
      return
    }

    // New track
    audio.src = url
    audio.load()
    setProgress(0)
    audio.play().catch(() => {})
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
  }, [])

  const resume = useCallback(() => {
    audioRef.current?.play().catch(() => {})
  }, [])

  const stop = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.pause()
    audio.currentTime = 0
    setProgress(0)
  }, [])

  return { play, pause, resume, stop, progress, duration }
}
