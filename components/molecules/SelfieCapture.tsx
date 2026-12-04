"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/atoms/Button";
import {
  LIVENESS_CAMERA_DENIED,
  LIVENESS_CAMERA_UNSUPPORTED,
  LIVENESS_CAPTURE,
  LIVENESS_REQUESTING_CAMERA,
  LIVENESS_RETAKE,
  LIVENESS_RETRY_CAMERA,
} from "@/lib/ui/copy";

type SelfieCaptureProps = {
  serverError?: string | null;
  onCapture: (dataUrl: string) => void;
};

type CameraState = "requesting" | "live" | "denied" | "unsupported";

/**
 * Captura pasiva simulada: el <video> vive montado desde el inicio y el
 * stream se adjunta en cuanto ambos existen (elemento + stream). Pide la
 * cámara al mostrarse, con estado visible, y permite reintentar si el
 * permiso se deniega. Nada sale del navegador: solo el dataURL queda en
 * la bandeja de la sesión para la vista resumen.
 */
export function SelfieCapture({ serverError, onCapture }: SelfieCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const liveRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [camera, setCamera] = useState<CameraState>(() => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      return "unsupported";
    }
    return "requesting";
  });
  const [preview, setPreview] = useState<string | null>(null);

  const stopStream = useCallback((s: MediaStream | null) => {
    if (typeof MediaStream !== "undefined" && s instanceof MediaStream) {
      s.getTracks().forEach((t) => t.stop());
    }
  }, []);

  const requestCamera = useCallback(async () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setCamera("unsupported");
      return;
    }
    setCamera("requesting");
    try {
      const next = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false,
      });
      setStream((previous) => {
        stopStream(previous);
        liveRef.current = next;
        return next;
      });
      setCamera("live");
    } catch {
      setCamera("denied");
    }
  }, [stopStream]);

  useEffect(() => {
    // Se difiere un tick para pintar primero "Solicitando acceso…": el
    // permiso del navegador aparece encima de ese estado visible.
    const timer = setTimeout(() => {
      void requestCamera();
    }, 0);
    return () => clearTimeout(timer);
  }, [requestCamera]);

  // Limpieza al desmontar (ref espejo: el .current puede cambiar).
  useEffect(() => {
    return () => {
      stopStream(liveRef.current);
      liveRef.current = null;
    };
  }, [stopStream]);

  // Adjunta el stream cuando el elemento YA existe (siempre montado).
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream, camera]);

  function snapshot() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setPreview(dataUrl);
    stopStream(stream);
    setStream(null);
    liveRef.current = null;
    onCapture(dataUrl);
  }

  function retake() {
    setPreview(null);
    onCapture("");
    void requestCamera();
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {camera !== "unsupported" && (
        <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-card border border-border bg-bg">
          {!preview && (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
          {preview && (
            <Image
              src={preview}
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          )}
          {camera === "requesting" && !preview && (
            <span className="absolute inset-0 flex items-center justify-center bg-bg/60 px-4">
              <span role="status" className="text-center text-sm text-text-secondary">
                {LIVENESS_REQUESTING_CAMERA}
              </span>
            </span>
          )}
        </span>
      )}
      <canvas ref={canvasRef} className="hidden" aria-hidden />
      {camera === "unsupported" && (
        <p role="alert" className="text-sm text-danger">
          {LIVENESS_CAMERA_UNSUPPORTED}
        </p>
      )}
      {camera === "denied" && !preview && (
        <>
          <p role="alert" className="text-sm text-danger">
            {LIVENESS_CAMERA_DENIED}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => void requestCamera()}>
              {LIVENESS_RETRY_CAMERA}
            </Button>
          </div>
        </>
      )}
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {camera === "live" && !preview && (
          <Button type="button" onClick={snapshot}>
            {LIVENESS_CAPTURE}
          </Button>
        )}
        {preview && (
          <Button type="button" variant="secondary" onClick={retake}>
            {LIVENESS_RETAKE}
          </Button>
        )}
      </div>
    </div>
  );
}
