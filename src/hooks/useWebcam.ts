"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface VideoDeviceOption {
  deviceId: string;
  label: string;
}

export type CameraStatus = "idle" | "loading" | "active" | "error";

export function useWebcam() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<VideoDeviceOption[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStatus("idle");
  }, []);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = allDevices
        .filter((d) => d.kind === "videoinput")
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Retro Camera ${index + 1}`,
        }));
      setDevices(videoInputs);
      if (videoInputs.length > 0 && !selectedDeviceId) {
        setSelectedDeviceId(videoInputs[0].deviceId);
      }
    } catch {
      // Ignore enumerate failure
    }
  }, [selectedDeviceId]);

  const startCamera = useCallback(
    async (overrideDeviceId?: string, overrideFacingMode?: "user" | "environment") => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setStatus("error");
        setErrorMessage(
          "Your browser does not support webcam access. Please use a modern browser over HTTPS or localhost."
        );
        return;
      }

      setStatus("loading");
      setErrorMessage(null);

      // Stop any previous active stream before opening a new one
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }

      const targetDeviceId = overrideDeviceId ?? selectedDeviceId;
      const targetFacing = overrideFacingMode ?? facingMode;

      const videoConstraints: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          }
        : {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        const activeTrack = stream.getVideoTracks()[0];
        const trackSettings = activeTrack?.getSettings();
        if (trackSettings?.deviceId) {
          setSelectedDeviceId(trackSettings.deviceId);
        }

        await refreshDevices();
        setStatus("active");
      } catch (err) {
        setStatus("error");
        if (err instanceof DOMException) {
          if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
            setErrorMessage(
              "Camera access was denied. Please allow camera permission in your browser settings and click Start Camera."
            );
          } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
            setErrorMessage(
              "No webcam was detected on your device. Please connect a camera and try again."
            );
          } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
            setErrorMessage(
              "Your camera is currently in use by another app. Close other camera apps and retry."
            );
          } else {
            setErrorMessage(`Unable to start camera (${err.name}). Please check your device.`);
          }
        } else {
          setErrorMessage("An unexpected error occurred while starting your camera.");
        }
      }
    },
    [facingMode, refreshDevices, selectedDeviceId]
  );

  const switchCamera = useCallback(async () => {
    if (devices.length > 1) {
      const currentIdx = devices.findIndex((d) => d.deviceId === selectedDeviceId);
      const nextIdx = (currentIdx + 1) % devices.length;
      const nextDevice = devices[nextIdx];
      setSelectedDeviceId(nextDevice.deviceId);
      await startCamera(nextDevice.deviceId);
    } else {
      const nextFacing = facingMode === "user" ? "environment" : "user";
      setFacingMode(nextFacing);
      setIsMirrored(nextFacing === "user");
      await startCamera(undefined, nextFacing);
    }
  }, [devices, facingMode, selectedDeviceId, startCamera]);

  const toggleMirror = useCallback(() => {
    setIsMirrored((prev) => !prev);
  }, []);

  const captureFrameDataUrl = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || status !== "active") return null;

    const vw = video.videoWidth || 960;
    const vh = video.videoHeight || 720;
    if (vw === 0 || vh === 0) return null;

    // Crop cleanly to 4:3 booth aspect ratio
    const targetRatio = 4 / 3;
    let sw = vw;
    let sh = vw / targetRatio;
    let sx = 0;
    let sy = (vh - sh) / 2;

    if (sh > vh) {
      sh = vh;
      sw = vh * targetRatio;
      sy = 0;
      sx = (vw - sw) / 2;
    }

    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 720;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.save();
    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    ctx.restore();

    return canvas.toDataURL("image/jpeg", 0.95);
  }, [isMirrored, status]);

  // Automatically release webcam when component unmounts
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  return {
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
  };
}
