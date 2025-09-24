import express from "express";
import multer from "multer";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

// Dummy prediction (random for now)
router.post("/predict", upload.single("image"), (req, res) => {
  const predictions = ["Diseased Skin", "Clear Skin"];
  const randomPrediction = predictions[Math.floor(Math.random() * predictions.length)];
  res.json({ prediction: randomPrediction });
});

export default router;
