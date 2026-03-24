# The Empathy Engine

The Empathy Engine is a full-stack web application that converts text into emotionally expressive speech.

It uses:
- a React + Vite frontend for the user interface
- a FastAPI backend for emotion detection and audio generation
- VADER Sentiment to classify text emotion
- gTTS to generate the base speech
- ffmpeg post-processing to make pitch, rate, and volume changes more noticeable

The core idea is simple:

1. The user enters text.
2. The frontend sends that text and voice controls to the backend.
3. The backend detects the emotion as `Happy`, `Neutral`, or `Frustrated`.
4. The backend maps that emotion to voice behavior.
5. The backend generates an MP3 file.
6. The frontend plays the audio and shows the detected settings.

## Features

- Landing page with hero section and workflow overview
- Dashboard for text input and audio generation
- Emotion detection using VADER Sentiment
- Emotion-to-voice mapping for pitch, rate, and volume
- Live UI feedback for:
  - pitch status
  - rate status
  - volume status
- Playable MP3 output with download support
- Separate dashboard tabs for:
  - `Summary`
  - `Instructions`
  - `Volume`
- Instructions tab in table format explaining how the system works
- Dedicated volume section on both the home page and dashboard
- Reset flow to clear the current state and start fresh

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios

### Backend

- FastAPI
- gTTS
- VADER Sentiment
- imageio-ffmpeg / ffmpeg processing

## Project Structure

```text
AI-Project/
|-- backend/
|   |-- main.py
|   |-- requirements.txt
|   `-- generated_audio/
|-- empathy-engine/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   `-- pages/
|   |-- package.json
|   |-- tailwind.config.js
|   `-- vite.config.js
|-- .gitignore
`-- README.md
```

## How It Works

| Step | Layer | What Happens | Output |
|---|---|---|---|
| 1 | Frontend | User types text and adjusts pitch, rate, and volume | Request payload is prepared |
| 2 | API | React sends a POST request to FastAPI | Backend receives text and controls |
| 3 | Emotion Detection | VADER analyzes text sentiment | Emotion is classified as `Happy`, `Neutral`, or `Frustrated` |
| 4 | Voice Mapping | Backend blends emotion presets with slider values | Applied pitch, rate, and volume are calculated |
| 5 | Speech Generation | gTTS generates the base speech MP3 | Base audio file is created |
| 6 | Audio Shaping | ffmpeg processing adjusts pitch/rate/volume more clearly | More expressive audio is produced |
| 7 | Response | Backend returns metadata and audio URL | Frontend renders player, summary, and download |

## Emotion Mapping Logic

The backend uses VADER compound sentiment to classify text:

- `Happy` for positive text
- `Neutral` for mixed or balanced text
- `Frustrated` for negative text

Then it maps emotion to vocal behavior:

| Emotion | Pitch | Rate | Volume | Intended Effect |
|---|---|---|---|---|
| Happy | Higher | Faster | Slightly stronger | Brighter, more energetic tone |
| Neutral | Normal | Normal | Normal | Balanced, natural tone |
| Frustrated | Lower | Slower | Slightly softer | Heavier, calmer tone |

The user sliders are not ignored. The backend blends the emotion preset with the user-selected values so the final voice reflects both the detected feeling and the manual controls.

## Pitch, Rate, and Volume

### Pitch

- Controls how bright or deep the voice feels
- High pitch trends toward a brighter tone
- Low pitch trends toward a deeper tone
- The dashboard shows live status like `Bright`, `Balanced`, or `Deep`

### Rate

- Controls the speed of speaking
- High rate produces faster delivery
- Low rate produces slower delivery
- The dashboard shows live status like `Fast`, `Normal`, or `Slow`

### Volume

- Controls how strong or soft the output feels
- High volume produces stronger playback
- Low volume produces softer playback
- The dashboard shows live status like `Strong`, `Balanced`, or `Soft`

## Setup Instructions

## 1. Frontend Setup

Create the Vite frontend:

```bash
npm create vite@latest empathy-engine
cd empathy-engine
npm install
npm install react-router-dom axios
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Run the frontend:

```bash
npm run dev
```

### PowerShell note on Windows

If PowerShell blocks `npm`, use:

```powershell
npm.cmd install
npm.cmd run dev
```

## 2. Backend Setup

Install backend dependencies:

```bash
cd backend
pip install fastapi uvicorn gtts vaderSentiment python-multipart imageio-ffmpeg
```

Or:

```bash
pip install -r requirements.txt
```

Run the backend:

```bash
uvicorn main:app --reload
```

If `uvicorn` is not available on PATH:

```bash
python -m uvicorn main:app --reload
```

## 3. Environment Configuration

The frontend defaults to:

```bash
http://127.0.0.1:8000
```

If needed, create `empathy-engine/.env`:

```bash
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Run the Full App

Start backend:

```powershell
cd d:\AI-Project\backend
python -m uvicorn main:app --reload
```

Start frontend:

```powershell
cd d:\AI-Project\empathy-engine
npm.cmd run dev
```

Then open the local Vite URL shown in the terminal, usually:

```text
http://localhost:5173
```

## API Overview

### `POST /api/generate-audio`

Request body:

```json
{
  "text": "I am feeling really happy today!",
  "pitch": 1.2,
  "rate": 1.1,
  "volume": 1.0
}
```

Response shape:

```json
{
  "emotion": "Happy",
  "sentimentScore": 0.726,
  "appliedParameters": {
    "pitch": 1.15,
    "rate": 1.13,
    "volume": 1.05
  },
  "toneProfile": {
    "status": "Bright",
    "description": "Higher pitch with a lighter, more energetic tone."
  },
  "voiceStyle": "Upbeat",
  "processingMode": "gTTS synthesis with ffmpeg post-processing",
  "summary": "Emotion was detected and the final expressive settings were applied.",
  "audioUrl": "http://127.0.0.1:8000/audio/example.mp3",
  "fileName": "example.mp3"
}
```

### `GET /health`

Returns:

```json
{
  "status": "ok"
}
```

## Notes

- `gTTS` creates the base speech, but strong tone differences are improved using ffmpeg processing.
- Generated audio files are saved inside `backend/generated_audio/`.
- Those generated MP3 files are ignored by the root `.gitignore`.
- The root `.gitignore` also ignores Python cache files, virtual environments, frontend build folders, and `node_modules`.

## Why This README Is Structured This Way

This README is intentionally detailed so anyone reviewing the assignment can quickly understand:

- what the project does
- how the workflow moves from input to output
- how the backend processes emotion and voice settings
- how to run both frontend and backend
- why pitch, rate, and volume behave the way they do

That is the main reason for the clearer sections, table-based explanation, and the full setup guide.
