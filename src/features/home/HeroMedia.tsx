"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { IMAGES, imageUrl } from "@/config/images";

const VIDEOS = [
  "/videos/restaurant-video.mp4",
  "/videos/food-cooking.mp4",
  "/videos/hotel-video.mp4",
  "/videos/hotel-interior.mp4",
] as const;

const IMAGE_DURATION = 6000;

interface NetworkInformation extends EventTarget {
  effectiveType?: string;
  saveData?: boolean;
}

function isConnectionConstrained() {
  const connection = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  return Boolean(
    connection?.saveData ||
    (connection?.effectiveType && ["slow-2g", "2g"].includes(connection.effectiveType)),
  );
}

export function HeroMedia({ introComplete, onImageReady }: { introComplete: boolean; onImageReady: () => void }) {
  const [slide, setSlide] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const imageReadyRef = useRef(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (
      slide !== 0 ||
      !imageReady ||
      !introComplete ||
      isConnectionConstrained() ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) return;

    const timer = window.setTimeout(() => setSlide(1), IMAGE_DURATION);
    return () => window.clearTimeout(timer);
  }, [slide, imageReady, introComplete]);

  const markImageReady = useCallback(() => {
    if (imageReadyRef.current) return;
    imageReadyRef.current = true;
    setImageReady(true);
    onImageReady();
  }, [onImageReady]);

  useEffect(() => {
    const image = imageRef.current;
    if (!image?.complete) return;

    if (image.naturalWidth > 0) {
      markImageReady();
    } else {
      console.error("Unable to load the Hotel KP hero image");
      setImageFailed(true);
      markImageReady();
    }
  }, [markImageReady]);

  const advance = () => {
    setVideoReady(false);
    if (slide >= VIDEOS.length) {
      setSlide(0);
    } else {
      setSlide(slide + 1);
    }
  };

  return (
    <div className="absolute inset-0 -z-10 bg-green-900" aria-hidden="true">
      {!imageFailed && (
        <picture
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            slide > 0 && videoReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <source
            type="image/webp"
            srcSet="/images/home/hero-640.webp 640w, /images/home/hero-1024.webp 1024w, /images/home/hero-1600.webp 1600w"
            sizes="100vw"
          />
          <img
            ref={imageRef}
            src={imageUrl(IMAGES.home.hero)}
            alt="The exterior of Hotel KP & Restaurant"
            fetchPriority="high"
            decoding="async"
            className="size-full object-cover object-[50%_60%] animate-hero-image-zoom"
            onLoad={markImageReady}
            onError={() => {
              console.error("Unable to load the Hotel KP hero image");
              setImageFailed(true);
              markImageReady();
            }}
          />
        </picture>
      )}
      {slide > 0 && (
        <video
          key={slide}
          className={`absolute inset-0 size-full object-cover object-[50%_60%] transition-opacity duration-1000 ease-in-out ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
          autoPlay
          muted
          playsInline
          preload="metadata"
          poster={imageUrl(IMAGES.home.hero)}
          onLoadedMetadata={(event) => {
            event.currentTarget.playbackRate = 0.5;
          }}
          onPlaying={() => setVideoReady(true)}
          onEnded={advance}
          onError={() => {
            console.error(`Unable to play hero video: ${VIDEOS[slide - 1]}`);
            advance();
          }}
        >
          <source src={VIDEOS[slide - 1]} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
