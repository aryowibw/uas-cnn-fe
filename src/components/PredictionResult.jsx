const formatPercent = (value) => {
  if (typeof value !== "number") return "0.00%";

  return `${(value * 100).toFixed(2)}%`;
};

const formatConditionLabel = (prediction) => {
  if (!prediction) return "";

  if (prediction.condition_label) {
    return prediction.condition_label;
  }

  if (prediction.condition) {
    if (prediction.condition === "fresh") return "Segar";
    if (prediction.condition === "rotten") return "Busuk";

    return prediction.condition;
  }

  if (prediction.label) {
    const condition = prediction.label.split("_")[0];

    if (condition === "fresh") return "Segar";
    if (condition === "rotten") return "Busuk";

    return prediction.label;
  }

  return "";
};

const formatFruitLabel = (prediction) => {
  if (!prediction) return "";

  if (prediction.fruit_label) {
    return prediction.fruit_label;
  }

  if (prediction.fruit) {
    const fruitLabelMap = {
      apple: "Apel",
      banana: "Pisang",
      grape: "Anggur",
      guava: "Jambu",
      jujube: "Bidara",
      mango: "Mangga",
      orange: "Jeruk",
      pomegranate: "Delima",
      strawberry: "Stroberi",
    };

    return fruitLabelMap[prediction.fruit] || prediction.fruit;
  }

  if (prediction.label && prediction.label.includes("_")) {
    const fruit = prediction.label.split("_")[1];

    const fruitLabelMap = {
      apple: "Apel",
      banana: "Pisang",
      grape: "Anggur",
      guava: "Jambu",
      jujube: "Bidara",
      mango: "Mangga",
      orange: "Jeruk",
      pomegranate: "Delima",
      strawberry: "Stroberi",
    };

    return fruitLabelMap[fruit] || fruit;
  }

  return "";
};

const getResultClassName = (prediction) => {
  if (!prediction) return "resultBox";

  const condition = prediction.condition || prediction.label?.split("_")[0];

  if (condition === "rotten") {
    return "resultBox resultBoxRotten";
  }

  return "resultBox resultBoxFresh";
};

function PredictionResult({ title, prediction }) {
  const conditionLabel = formatConditionLabel(prediction);
  const fruitLabel = formatFruitLabel(prediction);

  return (
    <div className={getResultClassName(prediction)}>
      <p className="resultLabel">{title}</p>

      <div className="resultMain">
        <div>
          <span className="resultCaption">Kondisi</span>
          <h2>{conditionLabel || "Tidak diketahui"}</h2>
        </div>

        {fruitLabel && (
          <div>
            <span className="resultCaption">Jenis buah</span>
            <h2>{fruitLabel}</h2>
          </div>
        )}
      </div>

      <div className="resultDetails">
        <p>
          Confidence total:{" "}
          <strong>{formatPercent(prediction.confidence)}</strong>
        </p>

        {typeof prediction.condition_confidence === "number" && (
          <p>
            Confidence kondisi:{" "}
            <strong>{formatPercent(prediction.condition_confidence)}</strong>
          </p>
        )}

        {typeof prediction.fruit_confidence === "number" && (
          <p>
            Confidence buah:{" "}
            <strong>{formatPercent(prediction.fruit_confidence)}</strong>
          </p>
        )}

        <p>
          Status confidence:{" "}
          <strong>
            {prediction.is_confident ? "Meyakinkan" : "Kurang meyakinkan"}
          </strong>
        </p>
      </div>
    </div>
  );
}

export default PredictionResult;