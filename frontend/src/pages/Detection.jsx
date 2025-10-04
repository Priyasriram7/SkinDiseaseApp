import { useState, useRef } from "react";
import axios from "axios";

export default function Detection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [points, setPoints] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [analysisDate, setAnalysisDate] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (uploadedFile) => {
    if (uploadedFile && uploadedFile.type.startsWith('image/')) {
      setFile(uploadedFile);
      setPreview(URL.createObjectURL(uploadedFile));
      setResult(null);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const token = localStorage.getItem("token");
      if (analysisDate) {
        formData.append("analysisDate", analysisDate);
      }

      const res = await axios.post("http://localhost:5000/api/ai/predict", formData, {
        headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${token}` },
      });

      setPoints(res.data.points ?? null);
      const isDiseased = res.data.condition && res.data.condition.toLowerCase() !== 'healthy';
      setResult({
        condition: res.data.condition,
        confidence: res.data.confidence,
        isDiseased,
        care: res.data.care,
        warning: res.data.warning,
        imagePath: res.data.imagePath
      });

      // Notify other views to refresh (e.g., Stats)
      window.dispatchEvent(new CustomEvent('analysis:updated'));
    } catch (err) {
      setResult({
        condition: "Error",
        confidence: 0,
        isDiseased: false,
        care: null,
        warning: null
      });
    } finally {
      setLoading(false);
    }
  };

  const resetDetection = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setLoading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Skin Detection</h1>
        <p className="text-gray-600">Upload an image to get AI-powered skin analysis</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Upload Image</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Analysis Date (optional)</label>
              <input
                type="date"
                value={analysisDate}
                onChange={(e) => setAnalysisDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="hidden md:block" />
          </div>
          
          {/* Drag and Drop Area */}
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive
                ? "border-blue-500 bg-blue-50"
                : "border-gray-300 hover:border-gray-400"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {preview ? (
              <div className="space-y-4">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg mx-auto"
                />
                <div className="flex space-x-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
                  >
                    Change Image
                  </button>
                  <button
                    onClick={resetDetection}
                    className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="text-6xl mb-4">📷</div>
                <p className="text-lg text-gray-600 mb-2">Drag and drop your image here</p>
                <p className="text-sm text-gray-500 mb-4">or</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition"
                >
                  Browse Files
                </button>
                <p className="text-xs text-gray-400 mt-2">Supports JPG, PNG, GIF up to 10MB</p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
          />

          {file && (
            <button
              onClick={handleUpload}
              disabled={loading}
              className="w-full mt-6 bg-green-600 text-white py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-semibold"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Analyzing...
                </div>
              ) : (
                "Detect Skin Condition"
              )}
            </button>
          )}
        </div>

        {/* Results Section */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Analysis Results</h2>
          
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Analyzing your image...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <div className={`p-6 rounded-lg text-center ${
                result.isDiseased 
                  ? "bg-red-50 border border-red-200" 
                  : "bg-green-50 border border-green-200"
              }`}>
                <div className="text-4xl mb-2">
                  {result.isDiseased ? "❌" : "✅"}
                </div>
                <h3 className={`text-xl font-semibold mb-2 ${
                  result.isDiseased ? "text-red-700" : "text-green-700"
                }`}>
                  {result.isDiseased ? "Diseased" : "Not Diseased"}
                </h3>
                <p className={`text-lg ${result.isDiseased ? "text-red-600" : "text-green-700"} mb-2`}>
                  Condition: {result.condition}
                </p>
                <p className={`text-sm font-medium ${
                  result.isDiseased ? "text-red-600" : "text-green-600"
                }`}>
                  Confidence: {result.confidence}%
                </p>
              </div>

              {(result.care || result.warning) && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.care && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-700 mb-2">Recommended Care</h4>
                      <p className="text-sm text-blue-700">{result.care}</p>
                    </div>
                  )}
                  {result.warning && (
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <h4 className="font-semibold text-orange-700 mb-2">Warning</h4>
                      <p className="text-sm text-orange-700">{result.warning}</p>
                    </div>
                  )}
                </div>
              )}

              {points !== null && (
                <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
                  <h4 className="font-semibold text-emerald-700 mb-1">Healing Points</h4>
                  <p className="text-sm text-emerald-700">Your current points: <span className="font-bold">{points}</span></p>
                </div>
              )}

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-700 mb-2">Important Note:</h4>
                <p className="text-sm text-blue-600">
                  This is an AI-powered analysis for informational purposes only. 
                  Please consult with a healthcare professional for medical diagnosis and treatment.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-lg">Upload an image to see results</p>
              <p className="text-sm mt-2">Your analysis will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
