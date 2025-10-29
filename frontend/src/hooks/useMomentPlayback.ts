import { useState, useEffect, useRef, useCallback } from 'react';

interface UseMomentPlaybackProps {
  momentId: string;
  isMuted: boolean;
  volume: number;
}

export const useMomentPlayback = ({ momentId, isMuted, volume }: UseMomentPlaybackProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [progress, setProgress] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const userHasPaused = useRef(false); // Track user's explicit pause action

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(e => console.error(`Moment ${momentId}: Play failed`, e));
      userHasPaused.current = false; // User wants to play
    } else {
      video.pause();
      userHasPaused.current = true; // User wants to pause
    }
  }, [momentId]);

  // Effect to sync the video element's audio state with the shared state
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;
    video.volume = isMuted ? 0 : volume;
  }, [isMuted, volume, isActive]);

  // Effect to sync the isPaused state with the video element
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => setIsPaused(false);
    const handlePause = () => setIsPaused(true);

    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    setIsPaused(video.paused); // Set initial state

    return () => { video.removeEventListener('play', handlePlay); video.removeEventListener('pause', handlePause); };
  }, [isActive]);

  // Observer to detect if this card is the one currently in view
  const containerRefCallback = useCallback((node: HTMLDivElement | null) => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsActive(entry.isIntersecting);
        if (videoRef.current) {
          const video = videoRef.current;
          if (entry.isIntersecting) {
            // Only autoplay if the user hasn't explicitly paused it.
            if (!userHasPaused.current) {
              // The video might not be ready to play yet, especially on first load.
              // We can wait for the 'canplay' event.
              const playPromise = video.play();
              if (playPromise !== undefined) {
                playPromise.catch(e => {
                  // Common errors: NotSupportedError, NotAllowedError (autoplay policy)
                  console.error(`Moment ${momentId}: Autoplay failed`, e);
                });
              }
            }
          } else {
            videoRef.current.pause();
          }
        }
      },
      { threshold: 0.7 } // At least 70% of the card must be visible
    );
    if (node) observer.observe(node);
    return () => { if (node) observer.disconnect() };
  }, [momentId]);

  // Effect to update the video progress bar
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const handleTimeUpdate = () => setProgress((video.currentTime / video.duration) * 100);
    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => video.removeEventListener('timeupdate', handleTimeUpdate);
  }, [isActive]);

  return { videoRef, progress, isActive, isPaused, containerRefCallback, togglePlayPause };
};