import { useState } from "react";
import LiveDetection from "./components/LiveDetection";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Mengubah label model menjadi kondisi saja
const formatConditionLabel = (label) => {
  if (!label) return "";

  const condition = label.split("_")[0];

  if (condition === "fresh") return "Segar";
  if (condition === "rotten") return "Busuk";

  return label;
};

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showLiveDetection, setShowLiveDetection] = useState(false);

  const handleFileChange = (event) => {
    const file = event.target.files[0];

    setPrediction(null);
    setErrorMessage("");

    if (!file) {
      setSelectedFile(null);
      setPreviewUrl("");
      return;
    }

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handlePredict = async () => {
    if (!selectedFile) {
      setErrorMessage("Silakan pilih gambar terlebih dahulu.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setPrediction(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(`${API_BASE_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        let message = "Gagal melakukan prediksi.";

        if (typeof data.detail === "string") {
          message = data.detail;
        } else if (data.detail?.message) {
          message = data.detail.message;
        }

        throw new Error(message);
      }

      setPrediction(data);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setPrediction(null);
    setErrorMessage("");

    const input = document.getElementById("fileInput");
    if (input) {
      input.value = "";
    }
  };

  return (
    <main className="page">
      <section className="card">
        <div className="header">
          <p className="badge">CNN Image Classification</p>

          <h1>Deteksi Buah Busuk</h1>

          <p className="description">
            Upload gambar buah, lalu sistem akan memprediksi apakah buah segar
            atau busuk.
          </p>
        </div>

        <div className="liveDropdown">
          <button
            type="button"
            className="secondaryButton liveToggleButton"
            onClick={() => setShowLiveDetection(!showLiveDetection)}
          >
            {showLiveDetection
              ? "Tutup Live Detection"
              : "Buka Live Detection"}
          </button>

          {showLiveDetection && <LiveDetection />}
        </div>

        <div className="uploadBox">
          <input
            id="fileInput"
            type="file"
            accept="image/png, image/jpeg, image/jpg"
            onChange={handleFileChange}
          />

          <label htmlFor="fileInput" className="uploadLabel">
            Pilih Gambar
          </label>

          <p className="fileName">
            {selectedFile ? selectedFile.name : "Belum ada gambar dipilih"}
          </p>
        </div>

        {previewUrl && (
          <div className="previewWrapper">
            <img
              src={previewUrl}
              alt="Preview buah"
              className="previewImage"
            />
          </div>
        )}

        {errorMessage && <p className="errorText">{errorMessage}</p>}

        {prediction && (
          <div className="resultBox">
            <p className="resultLabel">Hasil Prediksi</p>

            <h2>{formatConditionLabel(prediction.label)}</h2>

            <p>Confidence: {(prediction.confidence * 100).toFixed(2)}%</p>

            <p>
              Status confidence:{" "}
              {prediction.is_confident ? "Meyakinkan" : "Kurang meyakinkan"}
            </p>
          </div>
        )}

        <div className="actions">
          <button onClick={handlePredict} disabled={loading}>
            {loading ? "Memproses..." : "Deteksi"}
          </button>

          <button
            type="button"
            className="secondaryButton"
            onClick={resetForm}
          >
            Reset
          </button>
        </div>
      </section>
    </main>
  );
}

export default App;