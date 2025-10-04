import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";
import User from "../models/User.js";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Storage for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(__dirname, "../uploads");
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `ai-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";

// Simple in-memory disease knowledge base
const diseaseKB = {
  "acne": {
    name: "Acne",
    care: "Cleanse gently twice daily, use non-comedogenic products, apply benzoyl peroxide or salicylic acid. Avoid picking. Hydrate and consider a dermatologist if persistent.",
    severityGuidance: {
      low: "Mild acne. Maintain routine and monitor.",
      moderate: "Moderate acne. Add topical retinoid and spot treatments.",
      high: "Severe acne or cystic lesions. Seek dermatology care promptly."
    },
    warning: "If lesions are painful, cystic, or scarring, consult a dermatologist."
  },
  "skin_cancer": {
    name: "Skin Cancer (Suspicious Lesion)",
    care: "Protect from sun exposure, document lesion size/color changes, and schedule a clinical examination.",
    severityGuidance: {
      low: "Low suspicion. Recheck in 4 weeks if changes persist.",
      moderate: "Concerning features. Arrange a non-urgent dermatology visit.",
      high: "High suspicion for melanoma or NMSC. Seek urgent dermatology/biopsy."
    },
    warning: "If lesion is asymmetric, has irregular borders, multiple colors, >6mm, or evolving, seek urgent care."
  }
};

function classifyMock(buffer) {
  // Improved placeholder: derive a pseudo-hash from length and first bytes
  let score = buffer.length % 100;
  for (let i = 0; i < Math.min(32, buffer.length); i += 8) {
    score = (score + buffer[i]) % 100;
  }
  if (score < 33) {
    return { label: "acne", confidence: 0.75 + (score % 10) / 100 };
  } else if (score < 66) {
    return { label: "skin_cancer", confidence: 0.7 + (score % 12) / 100 };
  }
  return { label: "healthy", confidence: 0.85 + (score % 10) / 100 };
}

function severityFromConfidence(label, confidence) {
  if (label === "healthy") return "low";
  if (confidence >= 0.85) return "high";
  if (confidence >= 0.7) return "moderate";
  return "low";
}

// Predict endpoint (secured)
router.post("/predict", upload.single("image"), async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const imgPath = `/uploads/${req.file.filename}`;
    const buffer = fs.readFileSync(req.file.path);
    const pred = classifyMock(buffer);

    let condition = pred.label;
    let care = null;
    let warning = null;

    if (condition === "healthy") {
      care = "Skin appears healthy. Continue sun protection and routine skincare.";
    } else if (diseaseKB[condition]) {
      care = diseaseKB[condition].care;
      warning = diseaseKB[condition].warning;
    }

    const severity = severityFromConfidence(condition, pred.confidence);

    // Save analysis and award points
    const requestedDate = req.body.analysisDate ? new Date(req.body.analysisDate) : null;
    const analysis = {
      imagePath: imgPath,
      condition: condition === 'healthy' ? 'Healthy' : diseaseKB[condition]?.name || condition,
      confidence: Math.round(pred.confidence * 100),
      severity,
      care,
      warning,
      ...(requestedDate && !isNaN(requestedDate.getTime()) ? { createdAt: requestedDate } : {})
    };
    user.analyses.push(analysis);
    user.points += condition === 'healthy' ? 1 : 3; // reward more for actionable detections
    await user.save();

    return res.json({
      ...analysis,
      points: user.points
    });
  } catch (err) {
    console.error("AI predict error:", err);
    return res.status(500).json({ message: "Failed to analyze image" });
  }
});

// Disease search endpoint
router.get("/diseases", (req, res) => {
  const q = (req.query.q || "").toString().toLowerCase();
  const entries = Object.values(diseaseKB).map(d => ({
    key: d.name.toLowerCase(),
    name: d.name,
    care: d.care,
    warning: d.warning
  }));
  const results = q
    ? entries.filter(e => e.name.toLowerCase().includes(q))
    : entries;
  res.json({ results });
});

// User analysis history (secured)
router.get("/history", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ analyses: user.analyses, points: user.points });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch history" });
  }
});

// Weekly stats (secured)
router.get("/weekly-stats", async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(now.getDate() - 6);

    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      d.setHours(0,0,0,0);
      return d;
    });

    const counts = days.map((day, idx) => {
      const start = new Date(day);
      const end = new Date(day);
      end.setHours(23,59,59,999);
      const count = user.analyses.filter(a => {
        const t = new Date(a.createdAt);
        return t >= start && t <= end;
      }).length;
      return { date: day.toISOString().slice(0,10), count };
    });

    res.json({
      daily: counts,
      total: counts.reduce((s, d) => s + d.count, 0),
      points: user.points
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch weekly stats" });
  }
});

export default router;
