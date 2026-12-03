"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Button } from "@/components/atoms/Button";
import {
  LIVENESS_CAMERA_DENIED,
  LIVENESS_CAPTURE,
  LIVENESS_RETAKE,
  LIVENESS_UPLOAD_FALLBACK,
} from "@/lib/ui/copy";

type SelfieCaptureProps = {
  serverError?: string | null;
  onCapture: (dataUrl: string) => void;
};

/**
 * Captura pasiva simulada: muestra la cámara frontal y congela un fotograma
 * en canvas. Nada sale del navegador: solo el dataURL queda en la bandeja
 * de la sesión para la vista resumen. Sin cámara, permite subir una foto.
 */
export function SelfieCapture({ serverError, onCapture }: SelfieCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [denied, setDenied] = useState(
    () =>
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia,
  );
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let current: MediaStream | null = null;
    if (denied) return;
    void navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((s) => {
        if (!active) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        current = s;
        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => {
        if (active) setDenied(true);
      });
    return () => {
      active = false;
      current?.getTracks().forEach((t) => t.stop());
    };
  }, [denied]);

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
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
    onCapture(dataUrl);
  }

  function retake() {
    setPreview(null);
    onCapture("");
    void navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: "user" }, audio: false })
      .then((s) => {
        setStream(s);
        if (videoRef.current) videoRef.current.srcObject = s;
      })
      .catch(() => setDenied(true));
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {!denied && !preview && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="aspect-[4/3] w-full rounded-card border border-border bg-bg object-cover"
        />
      )}
      {preview && (
        <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-card border border-border">
          <Image
            src={preview}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        </span>
      )}
      <canvas ref={canvasRef} className="hidden" aria-hidden />
      {denied && (
        <p role="alert" className="text-sm text-danger">
          {LIVENESS_CAMERA_DENIED}
        </p>
      )}
      {serverError && (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {!preview ? (
          <>
            {!denied && (
              <Button type="button" onClick={snapshot}>
                {LIVENESS_CAPTURE}
              </Button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label={LIVENESS_UPLOAD_FALLBACK}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const url = URL.createObjectURL(file);
                setPreview(url);
                onCapture(url);
              }}
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileRef.current?.click()}
            >
              {LIVENESS_UPLOAD_FALLBACK}
            </Button>
          </>
        ) : (
          <Button type="button" variant="secondary" onClick={retake}>
            {LIVENESS_RETAKE}
          </Button>
        )}
      </div>
    </div>
  );
}
