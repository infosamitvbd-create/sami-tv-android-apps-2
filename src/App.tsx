/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import videojs from 'video.js';
import type Player from 'video.js/dist/video.js';
import { Play, Tv } from 'lucide-react';

const SPLASH_IMAGE = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhZmSDBrrAZoKryGm43WUZQWlIV8etMvZheVbl2RO76K_4G2mIhzD_J6zNrE8DXVcTlJQw0BsAQIfNcOcvZoLnklSQZphwF0UcgPhPP1x3J7m5uMEPnDQzaF1NGIhlgx9VN5orjfYQ34UcN6w5QHip6aC29CkKP2gfL1G8XWGxiY1_JpBX-AC6UBtXdY0Rn/s2752/ai_logo_diye_202604271709.jpeg";
const OFFLINE_IMAGE = "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEjEAXw3FjvagBUe_gFNisR_Wm-2ZTsFg25z7fBs7j0OErL4fVKFfu0cBZwrGz4SFYdM-UtbYZlFsu5h8ueVyFg_42NQOrJmrLudTj-gP3TOF_UvE_Rdv1qTXBCZD8gRrkg8utxn9yKvfZa-AYoTTegDM2oJ8mPnZ_2FEBlJEMZVb0a73lpb_CwQwpsng6vY/s2752/contract_by_SAMI_202604271731.jpeg";
const VIDEO_URL = "https://padmaonline.duckdns.org:8088/SamiTV/index.m3u8";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const videoRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);

  const startPlayback = () => {
    if (!videoRef.current || playerRef.current) return;

    // Remove splash and set playing state
    setShowSplash(false);
    setIsPlaying(true);
    setIsOffline(false);

    // Initialize player
    const videoElement = document.createElement('video-js');
    videoElement.classList.add('vjs-fill', 'vjs-big-play-centered');
    videoRef.current.appendChild(videoElement);

    const player = (playerRef.current = videojs(videoElement, {
      autoplay: 'any',
      controls: true,
      responsive: true,
      fluid: false,
      fill: true,
      errorDisplay: false, // Disable default error display
      sources: [{
        src: VIDEO_URL,
        type: 'application/x-mpegURL'
      }]
    }, () => {
      console.log('SamiTV Stream Ready');
    }));

    // Error handling for offline stream
    player.on('error', () => {
      console.log('Stream is offline or failed to load');
      setIsOffline(true);
    });

    // Request fullscreen automatically
    try {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen().catch(() => {});
      }
    } catch (e) {
      // Ignored if browser blocks
    }
  };

  useEffect(() => {
    // Automatically transition to stream after 4 seconds of splash
    const timer = setTimeout(() => {
      startPlayback();
    }, 4000);

    return () => {
      clearTimeout(timer);
      if (playerRef.current) {
        playerRef.current.dispose();
      }
    };
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden flex items-center justify-center">
      {/* App Content Layer */}
      <div 
        ref={videoRef} 
        className={`w-full h-full ${isPlaying && !isOffline ? 'block' : 'hidden'}`}
        data-vjs-player
      />

      {/* Offline Image Layer */}
      {isOffline && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 z-40 bg-black flex items-center justify-center"
        >
          <img 
            src={OFFLINE_IMAGE} 
            alt="Stream Offline"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-10 left-10 flex items-center gap-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
            <span className="text-white text-[10px] font-bold tracking-widest uppercase">Streaming Offline</span>
          </div>
        </motion.div>
      )}

      {/* Splash/Initial Load UI */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black"
          >
            {/* Background Image */}
            <motion.div 
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              transition={{ duration: 5, ease: "linear" }}
              className="absolute inset-0 w-full h-full"
            >
              <img 
                src={SPLASH_IMAGE} 
                alt="SamiTV Splash" 
                className="w-full h-full object-cover opacity-70"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
            </motion.div>

            {/* Logo/Title Area */}
            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, duration: 1 }}
                className="flex flex-col items-center"
              >
                <div className="w-24 h-24 bg-white/10 backdrop-blur-xl rounded-full flex items-center justify-center mb-6 border border-white/20 shadow-2xl">
                  <Tv className="w-12 h-12 text-white" />
                </div>
                <h1 className="text-5xl font-bold text-white tracking-[0.2em] font-sans">
                  SAMI<span className="text-red-600">TV</span>
                </h1>
                <div className="mt-4 flex items-center gap-3 bg-red-600/20 px-4 py-1.5 rounded-full border border-red-600/30">
                   <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                   <span className="text-red-500 text-[10px] font-bold tracking-[0.3em] uppercase underline-offset-4">Connecting Live</span>
                </div>
              </motion.div>

              {/* Progress Indicator */}
              <div className="mt-16 w-48 h-1 bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ x: "-100%" }}
                  animate={{ x: "0%" }}
                  transition={{ duration: 3.5, ease: "easeInOut" }}
                  className="h-full bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]"
                />
              </div>
            </div>

            {/* Footer */}
            <motion.div 
               className="absolute bottom-12 text-white/40 text-[9px] tracking-[0.5em] uppercase font-medium"
            >
              SAMI MEDIA NETWORK &bull; BD
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
