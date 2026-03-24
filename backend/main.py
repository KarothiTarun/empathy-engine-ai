from __future__ import annotations

import shutil
import subprocess
from pathlib import Path
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from gtts import gTTS
from imageio_ffmpeg import get_ffmpeg_exe
from pydantic import BaseModel, Field
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

BASE_DIR = Path(__file__).resolve().parent
AUDIO_DIR = BASE_DIR / "generated_audio"
AUDIO_DIR.mkdir(exist_ok=True)

analyzer = SentimentIntensityAnalyzer()

app = FastAPI(title="The Empathy Engine API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/audio", StaticFiles(directory=AUDIO_DIR), name="audio")


class AudioRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    pitch: float = Field(1.0, ge=0.5, le=1.5)
    rate: float = Field(1.0, ge=0.7, le=1.4)
    volume: float = Field(1.0, ge=0.6, le=1.4)


EMOTION_PRESETS = {
    "Happy": {"pitch": 1.18, "rate": 1.15, "volume": 1.08},
    "Neutral": {"pitch": 1.0, "rate": 1.0, "volume": 1.0},
    "Frustrated": {"pitch": 0.88, "rate": 0.86, "volume": 0.95},
}


def detect_emotion(text: str) -> tuple[str, float]:
    score = analyzer.polarity_scores(text)["compound"]
    if score >= 0.2:
        return "Happy", score
    if score <= -0.2:
        return "Frustrated", score
    return "Neutral", score


def blend_parameters(emotion: str, request: AudioRequest) -> dict[str, float]:
    preset = EMOTION_PRESETS[emotion]
    return {
        "pitch": round((preset["pitch"] * 0.65) + (request.pitch * 0.35), 2),
        "rate": round((preset["rate"] * 0.65) + (request.rate * 0.35), 2),
        "volume": round((preset["volume"] * 0.65) + (request.volume * 0.35), 2),
    }


def get_tone_profile(params: dict[str, float]) -> dict[str, str]:
    pitch = params["pitch"]
    if pitch >= 1.12:
        return {
            "status": "Bright",
            "description": "Higher pitch with a lighter, more energetic tone.",
        }
    if pitch <= 0.92:
        return {
            "status": "Deep",
            "description": "Lower pitch with a heavier, calmer tone.",
        }
    return {
        "status": "Balanced",
        "description": "Mid pitch with a steady, natural tone.",
    }


def get_voice_options(emotion: str, params: dict[str, float]) -> dict[str, object]:
    pitch = params["pitch"]
    rate = params["rate"]

    if emotion == "Happy" or pitch >= 1.12:
        return {
            "tld": "com.au",
            "slow": False,
            "voiceStyle": "Upbeat",
        }
    if emotion == "Frustrated" or pitch <= 0.92 or rate <= 0.9:
        return {
            "tld": "co.uk",
            "slow": True,
            "voiceStyle": "Calm-Low",
        }
    return {
        "tld": "com",
        "slow": False,
        "voiceStyle": "Balanced",
    }


def try_post_process_with_ffmpeg(
    source: Path, destination: Path, params: dict[str, float]
) -> str:
    ffmpeg_path = shutil.which("ffmpeg")
    if not ffmpeg_path:
        try:
            ffmpeg_path = get_ffmpeg_exe()
        except Exception:
            ffmpeg_path = None

    if not ffmpeg_path:
        shutil.copyfile(source, destination)
        return (
            "gTTS base synthesis (ffmpeg unavailable; parameters reported for "
            "expressive mapping)"
        )

    pitch_ratio = params["pitch"]
    rate_ratio = params["rate"]
    volume_ratio = params["volume"]
    pitch_shift = (pitch_ratio - 1.0) * 1.35
    sample_rate = int(22050 * (1.0 + pitch_shift))
    sample_rate = max(16000, min(sample_rate, 36000))
    tempo_ratio = rate_ratio / max(1.0 + (pitch_shift * 0.55), 0.65)
    atempo = min(max(tempo_ratio, 0.5), 2.0)

    if pitch_ratio >= 1.12:
        tone_filter = "equalizer=f=2800:t=q:w=1.1:g=6,equalizer=f=6200:t=q:w=1.0:g=4"
    elif pitch_ratio <= 0.92:
        tone_filter = "equalizer=f=180:t=q:w=1.2:g=5,equalizer=f=3200:t=q:w=1.0:g=-4"
    else:
        tone_filter = "equalizer=f=1200:t=q:w=1.0:g=1"

    filter_chain = (
        f"asetrate={sample_rate},aresample=22050,atempo={atempo},"
        f"{tone_filter},volume={volume_ratio}"
    )

    command = [
        ffmpeg_path,
        "-y",
        "-i",
        str(source),
        "-filter:a",
        filter_chain,
        str(destination),
    ]

    completed = subprocess.run(
        command,
        capture_output=True,
        text=True,
        check=False,
    )

    if completed.returncode != 0:
        shutil.copyfile(source, destination)
        return (
            "gTTS base synthesis (ffmpeg post-processing failed; parameters still "
            "mapped and returned)"
        )

    return "gTTS synthesis with ffmpeg post-processing"


def build_summary(
    emotion: str,
    score: float,
    params: dict[str, float],
    processing_mode: str,
    tone_profile: dict[str, str],
    voice_style: str,
) -> str:
    return (
        f"Emotion '{emotion}' was detected from the submitted text with a VADER "
        f"compound score of {score:.3f}. The backend applied pitch "
        f"{params['pitch']:.2f}, rate {params['rate']:.2f}, and volume "
        f"{params['volume']:.2f}. Pitch status: {tone_profile['status']}. "
        f"Voice style: {voice_style}. Audio generation mode: {processing_mode}."
    )


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/generate-audio")
def generate_audio(request: AudioRequest) -> dict[str, object]:
    text = request.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text input cannot be empty.")

    emotion, score = detect_emotion(text)
    params = blend_parameters(emotion, request)
    tone_profile = get_tone_profile(params)
    voice_options = get_voice_options(emotion, params)

    audio_id = uuid4().hex
    raw_path = AUDIO_DIR / f"{audio_id}_raw.mp3"
    final_path = AUDIO_DIR / f"{audio_id}.mp3"

    try:
        gTTS(
            text=text,
            lang="en",
            tld=voice_options["tld"],
            slow=voice_options["slow"],
        ).save(str(raw_path))
        processing_mode = try_post_process_with_ffmpeg(raw_path, final_path, params)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Audio generation failed: {exc}",
        ) from exc
    finally:
        if raw_path.exists():
            raw_path.unlink(missing_ok=True)

    return {
        "emotion": emotion,
        "sentimentScore": score,
        "appliedParameters": params,
        "toneProfile": tone_profile,
        "voiceStyle": voice_options["voiceStyle"],
        "processingMode": processing_mode,
        "summary": build_summary(
            emotion,
            score,
            params,
            processing_mode,
            tone_profile,
            voice_options["voiceStyle"],
        ),
        "audioUrl": f"http://127.0.0.1:8000/audio/{final_path.name}",
        "fileName": final_path.name,
    }
