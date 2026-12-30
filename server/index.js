import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'player-profile.json');

app.use(cors());
app.use(express.json());

const DEFAULT_PROFILE = {
  credits: 25000,
  highScores: {
    freeDrive: 0,
    timeTrial: 0,
    trafficChallenge: 0,
    checkpoint: 0,
  },
  bestDistance: 0,
  totalDistanceKm: 0,
};

function loadProfile() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    }
  } catch (err) {
    console.warn('Could not read profile file, using defaults:', err.message);
  }
  return { ...DEFAULT_PROFILE };
}

function saveProfile(profile) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
  } catch (err) {
    console.warn('Could not persist profile file:', err.message);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', game: 'STREET RUSH' });
});

app.get('/api/profile', (_req, res) => {
  res.json(loadProfile());
});

app.post('/api/profile', (req, res) => {
  const current = loadProfile();
  const updated = {
    ...current,
    ...req.body,
    highScores: {
      ...current.highScores,
      ...(req.body.highScores || {}),
    },
  };
  saveProfile(updated);
  res.json(updated);
});

app.listen(PORT, () => {
  console.log(`STREET RUSH backend API running on http://localhost:${PORT}`);
});
