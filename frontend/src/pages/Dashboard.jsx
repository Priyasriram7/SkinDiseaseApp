import { useState } from "react";
import axios from "axios";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState("");

  const handleFileChange = (e) => {
    const uploaded = e.target.files[0];
    setFile(uploaded);
    setPreview(URL.createObjectURL(uploaded));
  };
  const handleUpload = async () => {
    if (!file) return alert("Please select an image");

    const formData = new FormData();
    formData.append("image", file);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.post("http://localhost:5000/api/ai/predict", formData, {
        headers: { 
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`
        },
      });
      setResult(res.data.condition || "Analysis completed");
    } catch (err) {
      setResult("Error analyzing image");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6">
      <h1 className="text-4xl font-bold mb-4">SkinAI</h1>
      <p className="text-lg text-gray-600 mb-6">Upload Image</p>

      <input type="file" accept="image/*" onChange={handleFileChange} className="mb-4" />

      {preview && (
        <div className="mb-4">
          <img src={preview} alt="Preview" className="w-64 h-64 object-cover rounded-lg shadow-md" />
        </div>
      )}

      <button
        onClick={handleUpload}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Analyze
      </button>

      {result && (
        <p className="mt-6 text-xl font-semibold">
          Prediction: <span className="text-green-600">{result}</span>
        </p>
      )}
    </div>
  );
}
