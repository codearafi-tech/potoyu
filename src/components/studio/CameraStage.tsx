"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  FlipHorizontal2,
  Loader2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  SwitchCamera,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CapturedPhoto, FrameCount } from "@/types/photobooth";
import { CameraStatus, VideoDeviceOption } from "@/hooks/useWebcam";
import { playCountdownTone, playRetroShutterSound } from "@/utils/sound";

interface CameraStageProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  errorMessage: string | null;
  devices: VideoDeviceOption[];
  selectedDeviceId: string;
  isMirrored: boolean;
  frameCount: FrameCount;
  onChangeFrameCount: (count: FrameCount) => void;
  onStartCamera: (deviceId?: string) => Promise<void>;
  onSwitchCamera: () => Promise<void>;
  onToggleMirror: () => void;
  onSelectDevice: (deviceId: string) => void;
  captureFrameDataUrl: () => string | null;
  onCompleteSession: (photos: CapturedPhoto[]) => void;
  onNotify: (message: string) => void;
}

export function CameraStage({
  videoRef,
  status,
  errorMessage,
  devices,
  selectedDeviceId,
  isMirrored,
  frameCount,
  onChangeFrameCount,
  onStartCamera,
  onSwitchCamera,
  onToggleMirror,
  onSelectDevice,
  captureFrameDataUrl,
  onCompleteSession,
  onNotify,
}: CameraStageProps) {
  const [isSessionRunning, setIsSessionRunning] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [shutterPulse, setShutterPulse] = useState(false);
  const [capturedFrames, setCapturedFrames] = useState<CapturedPhoto[]>([]);
  const [currentShotIndex, setCurrentShotIndex] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [retakeModeIndex, setRetakeModeIndex] = useState<number | null>(null);

  const cancelledRef = useRef(false);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
    };
  }, []);

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const triggerShutterEffects = useCallback(() => {
    setIsFlashing(true);
    setShutterPulse(true);
    if (soundEnabled) {
      playRetroShutterSound();
    }
    setTimeout(() => setIsFlashing(false), 160);
    setTimeout(() => setShutterPulse(false), 260);
  }, [soundEnabled]);

  const runCountdownSequence = useCallback(async (): Promise<boolean> => {
    for (let sec = 3; sec >= 1; sec--) {
      if (cancelledRef.current) return false;
      setCountdown(sec);
      if (soundEnabled) {
        playCountdownTone(sec === 1);
      }
      await sleep(950);
    }
    if (cancelledRef.current) return false;
    setCountdown(null);
    return true;
  }, [soundEnabled]);

  const handleStartSession = async () => {
    if (isSessionRunning || status !== "active") return;

    cancelledRef.current = false;
    setIsSessionRunning(true);
    setCapturedFrames([]);
    setRetakeModeIndex(null);

    const collected: CapturedPhoto[] = [];

    for (let i = 0; i < frameCount; i++) {
      if (cancelledRef.current) break;
      setCurrentShotIndex(i + 1);

      const ok = await runCountdownSequence();
      if (!ok) break;

      triggerShutterEffects();
      const dataUrl = captureFrameDataUrl();

      if (!dataUrl) {
        onNotify("Unable to capture frame from camera. Please try again.");
        setIsSessionRunning(false);
        setCountdown(null);
        return;
      }

      const shot: CapturedPhoto = {
        id: `shot-${Date.now()}-${i + 1}`,
        dataUrl,
        timestamp: Date.now(),
      };
      collected.push(shot);
      setCapturedFrames([...collected]);

      if (i < frameCount - 1) {
        await sleep(1100);
      }
    }

    if (!cancelledRef.current && collected.length === frameCount) {
      await sleep(550);
      setIsSessionRunning(false);
      onCompleteSession(collected);
    } else {
      setIsSessionRunning(false);
      setCountdown(null);
    }
  };

  const handleRetakeSingle = async (index: number) => {
    if (isSessionRunning || status !== "active") return;
    cancelledRef.current = false;
    setIsSessionRunning(true);
    setRetakeModeIndex(index);
    setCurrentShotIndex(index + 1);

    const ok = await runCountdownSequence();
    if (!ok) {
      setIsSessionRunning(false);
      return;
    }

    triggerShutterEffects();
    const dataUrl = captureFrameDataUrl();
    if (dataUrl) {
      setCapturedFrames((prev) => {
        const next = [...prev];
        next[index] = {
          id: `shot-${Date.now()}-${index + 1}`,
          dataUrl,
          timestamp: Date.now(),
        };
        return next;
      });
      onNotify(`Frame #${index + 1} retaken!`);
    }

    setIsSessionRunning(false);
    setRetakeModeIndex(null);
  };

  const handleStartOver = () => {
    cancelledRef.current = true;
    setIsSessionRunning(false);
    setCountdown(null);
    setCapturedFrames([]);
    setCurrentShotIndex(0);
    setRetakeModeIndex(null);
    onNotify("Session reset. Ready for fresh poses!");
  };

  const progressPercentage =
    capturedFrames.length > 0
      ? Math.round((capturedFrames.length / frameCount) * 100)
      : 0;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* LEFT: RETRO BOOTH VIEWPORT */}
      <div className="lg:col-span-7">
        <div className="relative rounded-[2rem] border-[3px] border-[#352A25] bg-[#FFF9EF] p-3 sm:p-5 shadow-retro-lg">
          {/* Top Retro Booth Header Bar */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span
                className={`h-3 w-3 rounded-full border border-[#352A25] ${
                  status === "active"
                    ? "bg-[#4CAF50] animate-pulse"
                    : status === "error"
                    ? "bg-[#C83D36]"
                    : "bg-[#E8C66A]"
                }`}
              />
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#352A25]">
                {status === "active"
                  ? isSessionRunning
                    ? `Capturing Frame ${currentShotIndex} of ${frameCount}`
                    : "Booth Live Ready"
                  : status === "loading"
                  ? "Warming Up Lens..."
                  : status === "error"
                  ? "Camera Issue"
                  : "Camera Standby"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSoundEnabled((prev) => !prev)}
                className="inline-flex items-center gap-1 rounded-full border-2 border-[#352A25] bg-[#F5EBD7] px-2.5 py-1 font-mono text-[11px] font-bold text-[#352A25] transition-colors hover:bg-[#E8C66A]"
                title="Toggle booth sound"
              >
                {soundEnabled ? (
                  <Volume2 className="h-3.5 w-3.5" />
                ) : (
                  <VolumeX className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">
                  {soundEnabled ? "SFX ON" : "MUTED"}
                </span>
              </button>
            </div>
          </div>

          {/* Camera Viewport Container */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-[3px] border-[#352A25] bg-[#352A25]">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full object-cover transition-transform duration-300 ${
                isMirrored ? "-scale-x-100" : "scale-x-100"
              }`}
            />

            {/* Viewfinder Crosshairs */}
            {status === "active" && (
              <div className="pointer-events-none absolute inset-4 flex flex-col justify-between">
                <div className="flex justify-between font-mono text-lg text-[#FFF9EF]/60">
                  <span>⌜</span>
                  <span>⌝</span>
                </div>
                <div className="self-center rounded-full border border-[#FFF9EF]/35 p-3">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#E8C66A]/80" />
                </div>
                <div className="flex justify-between font-mono text-lg text-[#FFF9EF]/60">
                  <span>⌞</span>
                  <span>⌟</span>
                </div>
              </div>
            )}

            {/* Shutter Aperture Pulse Animation */}
            <AnimatePresence>
              {shutterPulse && (
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: [0, 1, 0] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.22 }}
                  className="pointer-events-none absolute inset-0 z-20 origin-center bg-[#352A25]"
                />
              )}
            </AnimatePresence>

            {/* Bright Flash Overlay */}
            <AnimatePresence>
              {isFlashing && (
                <motion.div
                  initial={{ opacity: 0.95 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="pointer-events-none absolute inset-0 z-30 bg-[#FFF9EF]"
                />
              )}
            </AnimatePresence>

            {/* Countdown Big Number */}
            <AnimatePresence mode="wait">
              {countdown !== null && (
                <motion.div
                  key={countdown}
                  initial={{ opacity: 0, scale: 0.45, rotate: -8 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 1.4 }}
                  transition={{ type: "spring", stiffness: 320, damping: 20 }}
                  className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#352A25]/35 backdrop-blur-[2px]"
                >
                  <span className="font-display text-8xl text-[#E8C66A] drop-shadow-[4px_4px_0px_#352A25] sm:text-9xl">
                    {countdown}
                  </span>
                  <span className="mt-2 rounded-full border-2 border-[#352A25] bg-[#FFF9EF] px-4 py-1 font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
                    {retakeModeIndex !== null
                      ? `Retaking Frame #${retakeModeIndex + 1}`
                      : `Pose for Frame #${currentShotIndex}`}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Camera Idle / Loading / Error Overlay */}
            {status !== "active" && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F5EBD7] p-6 text-center">
                {status === "loading" && (
                  <div className="flex flex-col items-center">
                    <Loader2 className="h-10 w-10 animate-spin text-[#C83D36]" />
                    <p className="mt-3 font-display text-xl text-[#352A25]">
                      Connecting Your Camera...
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#352A25]/70">
                      Please accept the browser permission prompt if shown.
                    </p>
                  </div>
                )}

                {status === "idle" && (
                  <div className="flex max-w-sm flex-col items-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#352A25] bg-[#E8C66A] shadow-retro-sm">
                      <Camera className="h-8 w-8 text-[#352A25]" />
                    </div>
                    <h3 className="font-display text-2xl text-[#352A25]">
                      Step Into The Booth
                    </h3>
                    <p className="mt-2 text-sm text-[#352A25]/80">
                      Click Start Camera below to turn on your webcam and preview your pose.
                    </p>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 1 }}
                      type="button"
                      onClick={() => void onStartCamera()}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-[#352A25] bg-[#C83D36] px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-[#FFF9EF] shadow-retro-sm"
                    >
                      <Camera className="h-4 w-4" />
                      Start Camera
                    </motion.button>
                  </div>
                )}

                {status === "error" && (
                  <div className="flex max-w-md flex-col items-center">
                    <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#352A25] bg-[#DFA6A0] shadow-retro-sm">
                      <AlertCircle className="h-7 w-7 text-[#C83D36]" />
                    </div>
                    <h3 className="font-display text-2xl text-[#352A25]">
                      Camera Unavailable
                    </h3>
                    <p className="mt-2 text-sm text-[#352A25]/85">
                      {errorMessage}
                    </p>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 1 }}
                      type="button"
                      onClick={() => void onStartCamera()}
                      className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-[#352A25] bg-[#E8C66A] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#352A25] shadow-retro-sm"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Retry Camera
                    </motion.button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Camera Hardware Controls Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void onStartCamera()}
                disabled={isSessionRunning || status === "loading"}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-3.5 py-2 font-mono text-xs font-bold text-[#352A25] shadow-retro-sm transition-colors hover:bg-[#E8C66A] disabled:opacity-50"
              >
                <Camera className="h-3.5 w-3.5" />
                Start Camera
              </button>

              <button
                type="button"
                onClick={() => void onSwitchCamera()}
                disabled={isSessionRunning || status !== "active"}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-3.5 py-2 font-mono text-xs font-bold text-[#352A25] shadow-retro-sm transition-colors hover:bg-[#E8C66A] disabled:opacity-50"
              >
                <SwitchCamera className="h-3.5 w-3.5" />
                Switch Camera
              </button>

              <button
                type="button"
                onClick={onToggleMirror}
                disabled={isSessionRunning}
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-[#352A25] px-3.5 py-2 font-mono text-xs font-bold shadow-retro-sm transition-colors disabled:opacity-50 ${
                  isMirrored
                    ? "bg-[#DFA6A0] text-[#352A25]"
                    : "bg-[#F5EBD7] text-[#352A25] hover:bg-[#E8C66A]"
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                Mirror {isMirrored ? "ON" : "OFF"}
              </button>
            </div>

            {/* Camera Device Selector when multiple cameras exist */}
            {devices.length > 1 && (
              <select
                value={selectedDeviceId}
                disabled={isSessionRunning}
                onChange={(e) => {
                  const id = e.target.value;
                  onSelectDevice(id);
                  void onStartCamera(id);
                }}
                className="max-w-[200px] truncate rounded-xl border-2 border-[#352A25] bg-[#FFF9EF] px-3 py-2 font-mono text-xs font-bold text-[#352A25] focus:outline-none"
                aria-label="Select camera device"
              >
                {devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* RIGHT: SESSION SETUP, PROGRESS & LIVE SHOT SLOTS */}
      <div className="flex flex-col gap-5 lg:col-span-5">
        {/* Session Configuration Card */}
        <div className="rounded-3xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#C83D36]">
              Booth Controls
            </span>
            <span className="rounded-full border border-[#352A25] bg-[#E8C66A] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#352A25]">
              3s TIMER
            </span>
          </div>

          <h2 className="mt-1 font-display text-2xl text-[#352A25]">
            Choose Your Strip Length
          </h2>

          {/* 3 or 4 Frames Selector */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            {([3, 4] as FrameCount[]).map((count) => {
              const active = frameCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  disabled={isSessionRunning}
                  onClick={() => {
                    onChangeFrameCount(count);
                    setCapturedFrames([]);
                  }}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 border-[#352A25] p-3.5 transition-all disabled:opacity-50 ${
                    active
                      ? "bg-[#C83D36] text-[#FFF9EF] shadow-retro-sm -translate-y-0.5"
                      : "bg-[#F5EBD7] text-[#352A25] hover:bg-[#E8C66A]"
                  }`}
                >
                  <span className="font-display text-2xl">{count} Frames</span>
                  <span className="mt-0.5 font-mono text-[10px] uppercase tracking-wider opacity-85">
                    {count === 3 ? "Classic Trio" : "Full Booth Strip"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Progress Bar Indicator */}
          <div className="mt-5">
            <div className="mb-1.5 flex items-center justify-between font-mono text-xs font-bold text-[#352A25]">
              <span>Session Progress</span>
              <span>
                {capturedFrames.length} / {frameCount} Taken
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full border-2 border-[#352A25] bg-[#F5EBD7]">
              <motion.div
                animate={{ width: `${progressPercentage}%` }}
                transition={{ type: "spring", stiffness: 180, damping: 20 }}
                className="h-full bg-[#C83D36]"
              />
            </div>
          </div>

          {/* Big Primary Shutter CTA */}
          <div className="mt-5 flex flex-col gap-2.5">
            <motion.button
              whileHover={{ y: -2, x: -1 }}
              whileTap={{ y: 2, x: 1 }}
              type="button"
              disabled={status !== "active" || isSessionRunning}
              onClick={() => void handleStartSession()}
              className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-[#352A25] bg-[#E8C66A] px-6 py-4 font-mono text-sm font-bold uppercase tracking-wider text-[#352A25] shadow-retro transition-colors hover:bg-[#C83D36] hover:text-[#FFF9EF] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Sparkles className="h-5 w-5" />
              {isSessionRunning ? "Session In Progress..." : "Start Photo Session"}
            </motion.button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSessionRunning || capturedFrames.length === 0}
                onClick={() => void handleStartSession()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#F5EBD7] px-3 py-2.5 font-mono text-xs font-bold text-[#352A25] shadow-retro-sm hover:bg-[#DFA6A0] disabled:opacity-45"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retake All
              </button>
              <button
                type="button"
                onClick={handleStartOver}
                disabled={capturedFrames.length === 0 && !isSessionRunning}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#352A25] bg-[#FFF9EF] px-3 py-2.5 font-mono text-xs font-bold text-[#C83D36] shadow-retro-sm hover:bg-[#F5EBD7] disabled:opacity-45"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Start Over
              </button>
            </div>
          </div>
        </div>

        {/* Live Captured Slots Strip */}
        <div className="rounded-3xl border-[3px] border-[#352A25] bg-[#FFF9EF] p-5 shadow-retro">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#352A25]">
              Film Slots
            </span>
            {capturedFrames.length > 0 && !isSessionRunning && (
              <span className="font-mono text-[10px] font-bold text-[#352A25]/65">
                Click a frame to retake
              </span>
            )}
          </div>

          <div
            className={`grid gap-3 ${
              frameCount === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
            }`}
          >
            {Array.from({ length: frameCount }).map((_, idx) => {
              const photo = capturedFrames[idx];
              const isActiveSlot =
                isSessionRunning && currentShotIndex === idx + 1;
              return (
                <motion.div
                  key={idx}
                  initial={false}
                  animate={{
                    scale: isActiveSlot ? 1.05 : 1,
                  }}
                  className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 ${
                    isActiveSlot
                      ? "border-[#C83D36] ring-2 ring-[#E8C66A]"
                      : "border-[#352A25]"
                  } bg-[#F5EBD7]`}
                >
                  {photo ? (
                    <button
                      type="button"
                      disabled={isSessionRunning}
                      onClick={() => void handleRetakeSingle(idx)}
                      className="group relative h-full w-full"
                      title={`Retake frame ${idx + 1}`}
                    >
                      <img
                        src={photo.dataUrl}
                        alt={`Captured frame ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-[#352A25]/60 font-mono text-[10px] font-bold uppercase text-[#FFF9EF] opacity-0 transition-opacity group-hover:opacity-100">
                        Retake
                      </span>
                      <CheckCircle2 className="absolute right-1 top-1 h-4 w-4 rounded-full bg-[#FFF9EF] text-[#4CAF50]" />
                    </button>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center font-mono text-xs font-bold text-[#352A25]/45">
                      <span>0{idx + 1}</span>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
