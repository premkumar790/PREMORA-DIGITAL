import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { VideoReelItem } from '../types/site';

interface ProceduralVideoPlayerProps {
  reel: VideoReelItem;
}

export function ProceduralVideoPlayer({ reel }: ProceduralVideoPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [streamReady, setStreamReady] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  // Real uploaded/linked video path vs real procedural stream in <video>
  useEffect(() => {
    if (reel.videoUrl) {
      setStreamReady(false);
      return;
    }

    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let time = 0;
    const width = 960;
    const height = 540;
    canvas.width = width;
    canvas.height = height;

    const renderProceduralFrame = () => {
      if (isPlayingRef.current) {
        time += 0.025;
        setProgress(((time % 12) / 12) * 100);
      }

      // Deep midnight studio canvas
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#04060C');
      bgGrad.addColorStop(0.5, '#091126');
      bgGrad.addColorStop(1, '#120A2A');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      if (reel.proceduralPreset === 'neural-waves') {
        for (let line = 0; line < 7; line++) {
          ctx.beginPath();
          ctx.strokeStyle =
            line % 2 === 0
              ? `rgba(59, 130, 246, ${0.25 + line * 0.09})`
              : `rgba(139, 92, 246, ${0.22 + line * 0.08})`;
          ctx.lineWidth = 2.2;
          for (let x = 0; x <= width; x += 12) {
            const y =
              height / 2 +
              Math.sin(x * 0.008 + time * (1 + line * 0.14) + line) * (65 + line * 14) +
              Math.cos(x * 0.015 - time * 1.2) * 24;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // Subtle glow orb
        const orb = ctx.createRadialGradient(
          width * 0.5 + Math.cos(time) * 120,
          height * 0.5 + Math.sin(time * 0.7) * 60,
          10,
          width * 0.5,
          height * 0.5,
          280
        );
        orb.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
        orb.addColorStop(1, 'rgba(6, 182, 212, 0)');
        ctx.fillStyle = orb;
        ctx.fillRect(0, 0, width, height);
      } else if (reel.proceduralPreset === 'kinetic-studio') {
        // Kinetic architectural grid & sweeping editorial bars
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.14)';
        ctx.lineWidth = 1;
        for (let gx = 0; gx < width; gx += 60) {
          ctx.beginPath();
          ctx.moveTo(gx, 0);
          ctx.lineTo(gx, height);
          ctx.stroke();
        }
        const barOffset = ((time * 90) % (width + 400)) - 200;
        ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
        ctx.fillRect(barOffset, 120, 180, 300);
        ctx.fillStyle = 'rgba(124, 58, 237, 0.22)';
        ctx.fillRect(width - barOffset - 160, 160, 140, 220);

        ctx.fillStyle = '#F8FAFC';
        ctx.font = '700 48px Syne, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('PREMORA DIGITAL', width / 2, height / 2 - 8);
        ctx.fillStyle = '#60A5FA';
        ctx.font = '500 17px JetBrains Mono, monospace';
        ctx.fillText('YOUR VISION · OUR DIGITAL INNOVATION', width / 2, height / 2 + 34);
      } else {
        // Spatial rotating geometric wireframe projection
        const cx = width / 2;
        const cy = height / 2;
        const rings = 5;
        for (let r = 0; r < rings; r++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(time * (0.4 + r * 0.15) * (r % 2 === 0 ? 1 : -1));
          ctx.strokeStyle = r % 2 === 0 ? 'rgba(34, 211, 238, 0.55)' : 'rgba(124, 58, 237, 0.55)';
          ctx.lineWidth = 1.8;
          const radius = 65 + r * 36;
          ctx.beginPath();
          ctx.ellipse(0, 0, radius, radius * (0.42 + Math.sin(time + r) * 0.22), 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Corner HUD timecode inside stream
      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.font = '500 13px JetBrains Mono, monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`PREMORA DIGITAL DEMO STREAM · ${reel.category.toUpperCase()}`, 28, 38);

      animId = requestAnimationFrame(renderProceduralFrame);
    };

    renderProceduralFrame();

    // Pipe real canvas MediaStream into real <video> element if supported
    const captureFn = (canvas as HTMLCanvasElement & { captureStream?: (fps?: number) => MediaStream }).captureStream;
    if (typeof captureFn === 'function') {
      try {
        const stream = captureFn.call(canvas, 30);
        video.srcObject = stream;
        video.play().catch(() => {});
        setStreamReady(true);
      } catch {
        setStreamReady(false);
      }
    }

    return () => {
      cancelAnimationFrame(animId);
      if (video.srcObject) {
        const tracks = (video.srcObject as MediaStream).getTracks();
        tracks.forEach((t) => t.stop());
        video.srcObject = null;
      }
    };
  }, [reel]);

  const togglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (videoRef.current) {
      if (next) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-2xl border border-slate-800 bg-[#04060C] ${
        isFullscreen ? 'fixed inset-4 z-50' : 'aspect-video w-full'
      }`}
    >
      {/* Hidden source canvas for procedural stream, or visible fallback if captureStream unsupported */}
      {!reel.videoUrl && (
        <canvas
          ref={canvasRef}
          className={streamReady ? 'hidden' : 'w-full h-full object-cover'}
          aria-hidden={streamReady}
        />
      )}

      {/* Real HTML5 <video> element */}
      <video
        ref={videoRef}
        src={reel.videoUrl || undefined}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        onTimeUpdate={() => {
          if (videoRef.current && videoRef.current.duration) {
            setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100);
          }
        }}
        className={`w-full h-full object-cover ${!reel.videoUrl && !streamReady ? 'hidden' : 'block'}`}
      />

      {/* Interactive Player Controls Bar */}
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 bg-gradient-to-t from-black/90 via-black/55 to-transparent flex flex-col gap-3">
        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-100"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-blue-600 flex items-center justify-center transition-colors shrink-0"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <div className="min-w-0">
              <p className="font-display text-sm font-semibold truncate">{reel.title}</p>
              <p className="text-[11px] text-slate-300 truncate">
                {reel.category} · {reel.isSampleDemo ? 'Editable Demo Reel' : 'Studio Reel'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'View fullscreen'}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
