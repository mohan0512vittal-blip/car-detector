let model;
let labels = [];

// Load labels
fetch("car_labels.json")
  .then(res => res.json())
  .then(data => { labels = data; });

// Load model
async function loadModel() {
  model = await tf.loadLayersModel("model/model.json");
  console.log("✅ Model loaded!");
}
loadModel();

const uploadInput = document.getElementById("upload");
const dropZone = document.getElementById("dropZone");
const preview = document.getElementById("preview");
const resultBox = document.getElementById("result");
const loader = document.getElementById("loader");

// Handle file preview
uploadInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (file) showPreview(file);
});

// Drag & drop
dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.style.background = "rgba(255,255,255,0.3)";
});
dropZone.addEventListener("dragleave", () => {
  dropZone.style.background = "rgba(255,255,255,0.1)";
});
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.style.background = "rgba(255,255,255,0.1)";
  const file = e.dataTransfer.files[0];
  if (file) {
    uploadInput.files = e.dataTransfer.files; // sync with input
    showPreview(file);
  }
});

// Show image preview
function showPreview(file) {
  const reader = new FileReader();
  reader.onload = () => {
    preview.src = reader.result;
    preview.style.display = "block";
  };
  reader.readAsDataURL(file);
}

// Preprocess image
function preprocessImage(imgElement) {
  return tf.browser.fromPixels(imgElement)
    .resizeNearestNeighbor([224, 224])
    .toFloat()
    .expandDims()
    .div(255.0);
}

// Predict button
document.getElementById("predictBtn").addEventListener("click", async () => {
  if (!model) {
    alert("Model not loaded yet!");
    return;
  }
  if (!preview.src) {
    alert("Please upload an image first.");
    return;
  }

  loader.style.display = "block";
  resultBox.innerText = "Analyzing...";

  await new Promise(resolve => setTimeout(resolve, 300)); // small pause for spinner

  const tensor = preprocessImage(preview);
  const prediction = model.predict(tensor);
  const probs = await prediction.data();

  const topIdx = probs.indexOf(Math.max(...probs));
  const label = labels[topIdx] || `Car ID ${topIdx}`;

  loader.style.display = "none";
  resultBox.innerText = `Prediction: ${label}`;
});
