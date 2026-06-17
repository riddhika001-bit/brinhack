import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { useTranslation } from "react-i18next";

const CHECK_INTERVAL = 2000;
const GRACE_TIME = 4000;

export default function useFaceProctoring({ enabled = true, onViolation, onError }) {

  const { t } = useTranslation();
  const tRef = useRef(t);

  useEffect(() => {
    tRef.current = t;
  }, [t]);

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const baseCenter = useRef(null);
  const baseEye = useRef(null);

  const lastViolation = useRef(0);
  const startTime = useRef(Date.now());

  const modelsLoaded = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Reset grace period start time when enabled
  useEffect(() => {
    if (enabled) {
      startTime.current = Date.now();
    }
  }, [enabled]);

  const detectorOptions = new faceapi.TinyFaceDetectorOptions({
    inputSize: 224,
    scoreThreshold: 0.3
  });

  const getEyeCenter = (eye) => {
    const x = eye.reduce((s, p) => s + p.x, 0) / eye.length;
    const y = eye.reduce((s, p) => s + p.y, 0) / eye.length;
    return { x, y };
  };

  /* CAMERA */

  useEffect(() => {
    if (!enabled) return;
    let activeStream = null;
    let isMounted = true;

    const startCamera = async () => {
      setIsLoading(true);
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Camera APIs are not supported. Ensure you are using localhost or HTTPS.");
        }

        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Camera request timed out")), 8000)
        );

        let stream;
        try {
          const streamPromise = navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" }
          });
          stream = await Promise.race([streamPromise, timeoutPromise]);
        } catch (err) {
          console.warn("Camera facingMode user constraint failed. Trying basic video constraint.", err);
          const fallbackPromise = navigator.mediaDevices.getUserMedia({
            video: true
          });
          stream = await Promise.race([fallbackPromise, timeoutPromise]);
        }

        if (!isMounted) {
          if (stream) stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        activeStream = stream;

        await new Promise((resolve, reject) => {
          const check = () => {
            if (!isMounted) {
              reject(new Error("Unmounted"));
              return;
            }
            if (videoRef.current) resolve();
            else requestAnimationFrame(check);
          };
          check();
        });

        const video = videoRef.current;
        await new Promise((resolve, reject) => {
          if (!isMounted) {
            reject(new Error("Unmounted"));
            return;
          }
          const t = setTimeout(() => {
            reject(new Error("Camera metadata request timed out"));
          }, 5000);

          video.onloadedmetadata = () => {
            clearTimeout(t);
            if (isMounted) resolve();
            else reject(new Error("Unmounted"));
          };

          video.srcObject = stream;

          if (video.readyState >= 1) {
            clearTimeout(t);
            resolve();
          }
        });

        if (isMounted && videoRef.current) {
          await videoRef.current.play();
          setCameraActive(true);
        }

      } catch (err) {
        if (err && err.message !== "Unmounted") {
          console.error("Camera proctoring failed:", err);
          setCameraActive(false);
          // Use callback instead of blocking alert()
          if (onErrorRef.current) onErrorRef.current(tRef.current("proctor.cameraDenied") || "Camera access denied. Please allow camera permission and reload.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      setCameraActive(false);
    };

  }, [enabled]);

  /* LOAD MODELS */

  useEffect(() => {
    if (!enabled) return;

    const loadModels = async () => {

      try {

        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri("/models/tiny_face_detector"),
          faceapi.nets.faceLandmark68Net.loadFromUri("/models/face_landmark_68")
        ]);

        modelsLoaded.current = true;

      } catch {
        // Use callback instead of blocking alert()
        if (onErrorRef.current) onErrorRef.current(tRef.current("proctor.modelLoadFail") || "Face detection models failed to load. Proctoring disabled.");
      }
    };

    loadModels();

  }, [enabled]);

  /* PROCTOR LOOP */

  useEffect(() => {
    if (!enabled) return;

    const interval = setInterval(async () => {

      const video = videoRef.current;

      if (!video) return;
      if (!modelsLoaded.current) return;
      if (video.videoWidth === 0 || video.videoHeight === 0) return;
      if (Date.now() - startTime.current < GRACE_TIME) return;
      if (Date.now() - lastViolation.current < CHECK_INTERVAL) return;

      let detections = [];

      try {

        detections = await faceapi
          .detectAllFaces(video, detectorOptions)
          .withFaceLandmarks();

      } catch {
        return;
      }

      if (detections.length === 0) {
        baseCenter.current = null;
        baseEye.current = null;
        lastViolation.current = Date.now();
        onViolation(tRef.current("proctor.noFace"));
        return;
      }

      if (detections.length > 1) {
        baseCenter.current = null;
        baseEye.current = null;
        lastViolation.current = Date.now();
        onViolation(tRef.current("proctor.multipleFaces"));
        return;
      }

      const detection = detections[0];

      const box = detection.detection.box;

      const centerX = box.x + box.width / 2;
      const centerY = box.y + box.height / 2;

      const leftEye = detection.landmarks.getLeftEye();
      const rightEye = detection.landmarks.getRightEye();

      const leftCenter = getEyeCenter(leftEye);
      const rightCenter = getEyeCenter(rightEye);

      const eyeX = (leftCenter.x + rightCenter.x) / 2;
      const eyeY = (leftCenter.y + rightCenter.y) / 2;

      const normEyeX = (eyeX - box.x) / box.width;
      const normEyeY = (eyeY - box.y) / box.height;

      if (!baseCenter.current) {

        baseCenter.current = { centerX, centerY };
        baseEye.current = { x: normEyeX, y: normEyeY };

        return;
      }

      /* FACE SHIFT */

      const dx = Math.abs(centerX - baseCenter.current.centerX);
      const dy = Math.abs(centerY - baseCenter.current.centerY);

      if (dx > 20 || dy > 20) {

        lastViolation.current = Date.now();
        onViolation(tRef.current("proctor.faceShifted"));

        baseCenter.current = { centerX, centerY };
        baseEye.current = { x: normEyeX, y: normEyeY };

        return;
      }

      /* EYE MOVEMENT */

      const ex = Math.abs(normEyeX - baseEye.current.x);
      const ey = Math.abs(normEyeY - baseEye.current.y);

      if (ex > 0.04 || ey > 0.04) {
        lastViolation.current = Date.now();
        onViolation(tRef.current("proctor.eyeMovement"));
      }

    }, CHECK_INTERVAL);

    return () => clearInterval(interval);

  }, [enabled, onViolation]);

  return { videoRef, cameraActive, isLoading };

}