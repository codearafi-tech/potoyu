"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, CheckCircle2, Eye, Sliders, Sparkles } from "lucide-react";
import { useWebcam } from "@/hooks/useWebcam";
import { CapturedPhoto, FrameCount, StudioStage } from "@/types/photobooth";
import { CameraStage } from "@/components/studio/CameraStage";
import { PreviewStage } from "@/components/studio/PreviewStage";
import { EditorStage } from "@/components/studio/EditorStage";

export function StudioWorkspace() {
  const {
    videoRef,
    status,
    errorMessage,
    devices,
    selectedDeviceId,
    isMirrored,
    startCamera,
    stopCamera,
    switchCamera,
    toggleMirror,
    captureFrameDataUrl,
    setSelectedDeviceId,
  } = useWebcam();

  const [stage, setStage] = useState<StudioStage>("capture");
  const [frameCount, setFrameCount] = useState<FrameCount>(4);
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Auto-request webcam on studio entry & release when leaving capture stage
  useEffect(() => {
    if (stage === "capture") {
      void startCamera();
    } else {
      stopCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage]);

  const handleCompleteSession = (photos: CapturedPhoto[]) => {
    setCapturedPhotos(photos);
    setStage("preview");
    notify("Great shots! Preview your poses or enter the editor.");
  };

  const handleRetakeAll = () => {
    setCapturedPhotos([]);
    setStage("capture");
  };

  const handleStartOver = () => {
    setCapturedPhotos([]);
    setStage("capture");
    notify("Started fresh booth session.");
  };

  const stepMeta = [
    { id: "capture" as const, label: "1. Camera Booth", icon: Camera },
    { id: "preview" as const, label: "2. Preview Shots", icon: Eye },
    { id: "editor" as const, label: "3. Style & Export", icon: Sliders },
  ];

  return (
    <main className="flex-1 bg-[#F5EBD7] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Studio Step Indicator Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#C83D36]">
              <Sparkles className="h-3.5 w-3.5" />
              potoyu Retro Studio
            </span>
            <h1 className="font-display text-3xl text-[#352A25] sm:text-4xl">
              Step Behind The Curtain
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {stepMeta.map((step) => {
              const Icon = step.icon;
              const isCurrent = stage === step.id;
              const isDone =
                (step.id === "capture" && stage !== "capture") ||
                (step.id === "preview" && stage === "editor");

              return (
                <div
                  key={step.id}
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#352A25] px-3.5 py-1.5 font-mono text-xs font-bold transition-colors ${
                    isCurrent
                      ? "bg-[#C83D36] text-[#FFF9EF] shadow-retro-sm"
                      : isDone
                      ? "bg-[#E8C66A] text-[#352A25]"
                      : "bg-[#FFF9EF] text-[#352A25]/60"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Icon className="h-3.5 w-3.5" />
                  )}
                  {step.label}
                </div>
              );
            })}
          </div>
        </div>

        {/* Stage Content Transitions */}
        <AnimatePresence mode="wait">
          {stage === "capture" && (
            <motion.div
              key="stage-capture"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
            >
              <CameraStage
                videoRef={videoRef}
                status={status}
                errorMessage={errorMessage}
                devices={devices}
                selectedDeviceId={selectedDeviceId}
                isMirrored={isMirrored}
                frameCount={frameCount}
                onChangeFrameCount={setFrameCount}
                onStartCamera={startCamera}
                onSwitchCamera={switchCamera}
                onToggleMirror={toggleMirror}
                onSelectDevice={setSelectedDeviceId}
                captureFrameDataUrl={captureFrameDataUrl}
                onCompleteSession={handleCompleteSession}
                onNotify={notify}
              />
            </motion.div>
          )}

          {stage === "preview" && (
            <PreviewStage
              key="stage-preview"
              photos={capturedPhotos}
              onRetakeAll={handleRetakeAll}
              onStartOver={handleStartOver}
              onProceedToEditor={() => setStage("editor")}
              onNotify={notify}
            />
          )}

          {stage === "editor" && (
            <EditorStage
              key="stage-editor"
              photos={capturedPhotos}
              onBackToPreview={() => setStage("preview")}
              onStartOver={handleStartOver}
              onNotify={notify}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Retro Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-2xl border-2 border-[#352A25] bg-[#E8C66A] px-4 py-3 font-mono text-xs font-bold text-[#352A25] shadow-retro"
          >
            <Sparkles className="h-4 w-4 text-[#C83D36]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
