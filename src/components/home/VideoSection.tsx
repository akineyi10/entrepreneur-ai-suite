import { useState, useRef } from "react";
import { Play, Pause, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Section } from "./Section";
const VIDEO_SRC = "/videos/homepage-walkthrough.mp4";
const VIDEO_POSTER = "/videos/homepage-walkthrough-poster.jpg";

export function VideoSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const handleEnded = () => setIsPlaying(false);

  return (
    <Section
      id="video"
      eyebrow="See It In Action"
      title="Unlocking Business Growth with AI"
      description="In five minutes, the founder walks you through the whole platform — how to get in, what it is for, and how to use it to build and grow your business."
      className="bg-brand-soft/40"
    >
      <div className="relative mx-auto mt-14 max-w-5xl">
        <div className="group relative overflow-hidden rounded-3xl border border-border bg-card shadow-lift">
          <video
            ref={videoRef}
            src={VIDEO_SRC}
            poster={VIDEO_POSTER}
            preload="metadata"
            playsInline
            muted
            loop={false}
            className="aspect-video w-full object-cover"
            onEnded={handleEnded}
            onClick={togglePlay}
          />

          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/30"
              aria-label="Play video"
            >
              <span className="flex size-20 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow transition-transform group-hover:scale-105">
                <Play className="size-8 fill-current" aria-hidden="true" />
              </span>
            </button>
          )}

          <div className="absolute bottom-4 right-4 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pause video" : "Play video"}
              className="rounded-full bg-background/90 backdrop-blur-sm"
            >
              {isPlaying ? (
                <Pause className="size-4" aria-hidden="true" />
              ) : (
                <Play className="size-4" aria-hidden="true" />
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              onClick={toggleMute}
              aria-label={isMuted ? "Unmute video" : "Mute video"}
              className="rounded-full bg-background/90 backdrop-blur-sm"
            >
              {isMuted ? (
                <VolumeX className="size-4" aria-hidden="true" />
              ) : (
                <Volume2 className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </Section>
  );
}
