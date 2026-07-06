import { useEffect, useRef, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const DETECTION_INTERVAL_MS = 2000;

const formatConditionLabel = (label) => {
  if (!label) return "";

  const condition = label.split("_")[0];

  if (condition === "fresh") return "Segar";
  if (condition === "rotten") return "Busuk";

  return label;
};

function LiveDetection() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const predictingRef = useRef(false);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [livePrediction, setLivePrediction] = useState(null);
  const [liveError, setLiveError] = useState("");

  const sendFrameToPredict = async () => {
    if (!videoRef.current || !canvasRef.current || predictingRef.current) {
      return;
    }

    predictingRef.current = true;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {
      if (!blob) {
        predictingRef.current = false;
        return;
      }

      const formData = new FormData();
      formData.append("file", blob, "live-camera.jpg");

      try {
        const response = await fetch(`${API_BASE_URL}/predict`, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          let message = "Gagal melakukan prediksi live.";

          if (typeof data.detail === "string") {
            message = data.detail;
          } else if (data.detail?.message) {
            message = data.detail.message;
          }

          throw new Error(message);
        }

        setLivePrediction(data);
        setLiveError("");
      } catch (error) {
        setLiveError(error.message);
      } finally {
        predictingRef.current = false;
      }
    }, "image/jpeg");
  };

  const startCamera = async () => {
    try {
      setLiveError("");
      setLivePrediction(null);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "environment",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setIsCameraActive(true);

      intervalRef.current = setInterval(() => {
        sendFrameToPredict();
      }, DETECTION_INTERVAL_MS);
    } catch (error) {
      setLiveError("Kamera tidak dapat diakses.");
    }
  };

  const stopCamera = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    setIsCameraActive(false);
    setLivePrediction(null);
    setLiveError("");
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="liveBox">
      <h2>Live Detection</h2>

      <p className="description">
        Gunakan kamera HP atau laptop untuk mendeteksi kondisi buah secara
        otomatis setiap 2 detik.
      </p>

      <div className="previewWrapper">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="previewImage"
        />

        <canvas ref={canvasRef} style={{ display: "none" }} />
      </div>

      {liveError && <p className="errorText">{liveError}</p>}

      {livePrediction && (
        <div className="resultBox">
          <p className="resultLabel">Hasil Live Detection</p>

          <h2>{formatConditionLabel(livePrediction.label)}</h2>

          <p>Confidence: {(livePrediction.confidence * 100).toFixed(2)}%</p>

          <p>
            Status confidence:{" "}
            {livePrediction.is_confident ? "Meyakinkan" : "Kurang meyakinkan"}
          </p>
        </div>
      )}

      <div className="actions">
        <button onClick={startCamera} disabled={isCameraActive}>
          Mulai Kamera
        </button>

        <button
          type="button"
          className="secondaryButton"
          onClick={stopCamera}
          disabled={!isCameraActive}
        >
          Stop Kamera
        </button>
      </div>
    </div>
  );
}

export default LiveDetection;