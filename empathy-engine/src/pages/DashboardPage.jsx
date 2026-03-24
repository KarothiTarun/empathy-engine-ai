import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import EmotionBadge from "../components/EmotionBadge.jsx";
import ParameterSlider from "../components/ParameterSlider.jsx";
import { generateAudio } from "../api/client.js";

const initialControls = {
  pitch: 1,
  rate: 1,
  volume: 1,
};

const sampleText =
  "I appreciate how thoughtfully you handled that situation. It made the experience feel much calmer and more human.";

function getPitchPreviewStatus(pitch) {
  if (pitch >= 1.12) {
    return {
      status: "Bright",
      description: "Current pitch is set for a lighter and more energetic tone.",
    };
  }
  if (pitch <= 0.92) {
    return {
      status: "Deep",
      description: "Current pitch is set for a lower and calmer tone.",
    };
  }
  return {
    status: "Balanced",
    description: "Current pitch is set for a natural and steady tone.",
  };
}

function getRatePreviewStatus(rate) {
  if (rate >= 1.15) {
    return {
      status: "Fast",
      description: "Current rate is tuned for quicker and more energetic delivery.",
    };
  }
  if (rate <= 0.9) {
    return {
      status: "Slow",
      description: "Current rate is tuned for slower and more deliberate delivery.",
    };
  }
  return {
    status: "Normal",
    description: "Current rate is tuned for a natural speaking pace.",
  };
}

function getVolumePreviewStatus(volume) {
  if (volume >= 1.15) {
    return {
      status: "Strong",
      description: "Current volume is tuned for a fuller and more present output.",
    };
  }
  if (volume <= 0.85) {
    return {
      status: "Soft",
      description: "Current volume is tuned for a gentler and quieter output.",
    };
  }
  return {
    status: "Balanced",
    description: "Current volume is tuned for a comfortable listening level.",
  };
}

function DashboardPage() {
  const [text, setText] = useState(sampleText);
  const [controls, setControls] = useState(initialControls);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("summary");
  const audioRef = useRef(null);

  useEffect(() => {
    if (audioRef.current && result?.audioUrl) {
      audioRef.current.load();
    }
  }, [result]);

  const currentPitchStatus = getPitchPreviewStatus(controls.pitch);
  const currentRateStatus = getRatePreviewStatus(controls.rate);
  const currentVolumeStatus = getVolumePreviewStatus(controls.volume);

  const updateControl = (key, value) => {
    setControls((current) => ({ ...current, [key]: value }));
  };

  const handleReset = () => {
    setText("");
    setControls(initialControls);
    setResult(null);
    setError("");
    setActiveTab("summary");
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.load();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await generateAudio({
        text,
        pitch: controls.pitch,
        rate: controls.rate,
        volume: controls.volume,
      });
      setResult(data);
    } catch (requestError) {
      const detail =
        requestError.response?.data?.detail ||
        "Something went wrong while generating the audio.";
      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen px-6 py-8 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-full border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl">
          <div>
            <p className="font-display text-lg font-semibold">The Empathy Engine</p>
            <p className="text-xs text-slate-300">
              Emotion detection, voice mapping, and MP3 synthesis
            </p>
          </div>
          <Link
            to="/"
            className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            Back to Landing
          </Link>
        </div>

        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <form className="glass-panel rounded-[2rem] p-6 md:p-8" onSubmit={handleSubmit}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                  Dashboard
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold text-white md:text-4xl">
                  Convert text into emotionally expressive speech
                </h1>
              </div>
              <EmotionBadge emotion={result?.emotion} />
            </div>

            <label className="mt-8 block">
              <span className="mb-3 block text-sm font-semibold text-slate-200">
                Input Text
              </span>
              <textarea
                className="min-h-[260px] w-full rounded-[1.75rem] border border-white/10 bg-slate-950/40 p-5 text-base text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/40 focus:ring-2 focus:ring-cyan-300/20"
                placeholder="Type the message you want transformed into speech..."
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
            </label>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <ParameterSlider
                label="Pitch"
                min={0.5}
                max={1.5}
                step={0.05}
                value={controls.pitch}
                onChange={(value) => updateControl("pitch", value)}
                hint="Lower feels grounded, higher feels bright"
              />
              <ParameterSlider
                label="Rate"
                min={0.7}
                max={1.4}
                step={0.05}
                value={controls.rate}
                onChange={(value) => updateControl("rate", value)}
                hint="Blend user preference with emotion preset"
              />
              <ParameterSlider
                label="Volume"
                min={0.6}
                max={1.4}
                step={0.05}
                value={controls.volume}
                onChange={(value) => updateControl("volume", value)}
                hint="Metadata for expressive summary and playback"
              />
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                {
                  label: "Live Pitch Status",
                  value: currentPitchStatus.status,
                  metric: `Pitch ${controls.pitch.toFixed(2)}`,
                  description: currentPitchStatus.description,
                },
                {
                  label: "Live Rate Status",
                  value: currentRateStatus.status,
                  metric: `Rate ${controls.rate.toFixed(2)}`,
                  description: currentRateStatus.description,
                },
                {
                  label: "Live Volume Status",
                  value: currentVolumeStatus.status,
                  metric: `Volume ${controls.volume.toFixed(2)}`,
                  description: currentVolumeStatus.description,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-[1.5rem] border border-cyan-300/15 bg-cyan-300/5 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-2 text-lg font-semibold text-white">
                        {item.value}
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm font-semibold text-cyan-100">
                      {item.metric}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={loading || !text.trim()}
                className="inline-flex w-full items-center justify-center gap-3 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-fuchsia-400 px-6 py-4 text-base font-semibold text-slate-950 transition hover:shadow-glow disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                    Generating Audio...
                  </>
                ) : (
                  "Generate Audio"
                )}
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-4 text-base font-semibold text-white transition hover:bg-white/10"
              >
                Reset
              </button>
            </div>

            {error ? (
              <div className="mt-4 rounded-2xl border border-rose-300/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            ) : null}
          </form>

          <section className="space-y-6">
            <div className="glass-panel rounded-[2rem] p-3">
              <div className="grid gap-3 md:grid-cols-3">
                {[
                  { id: "summary", label: "Summary" },
                  { id: "instructions", label: "Instructions" },
                  { id: "volume", label: "Volume" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-[1.25rem] px-4 py-3 text-sm font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-cyan-300 to-sky-400 text-slate-950"
                        : "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <article className="glass-panel rounded-[2rem] p-6 md:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                    Output
                  </p>
                  <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                    Playback and download
                  </h2>
                </div>
                <EmotionBadge emotion={result?.emotion} />
              </div>

              {result ? (
                <>
                  <audio
                    ref={audioRef}
                    className="mt-6 w-full"
                    controls
                    preload="metadata"
                  >
                    <source src={result.audioUrl} type="audio/mpeg" />
                  </audio>
                  <a
                    href={result.audioUrl}
                    download={result.fileName}
                    className="mt-4 inline-flex rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15"
                  >
                    Download MP3
                  </a>
                </>
              ) : (
                <div className="mt-6 rounded-[1.75rem] border border-dashed border-white/15 bg-white/5 p-6 text-sm leading-7 text-slate-300">
                  Your generated clip will appear here with a built-in player,
                  play/pause controls, and a download link.
                </div>
              )}
            </article>

            {activeTab === "summary" ? (
              <article className="glass-panel rounded-[2rem] p-6 md:p-8">
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                  Emotion Summary
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  Detected state and applied parameters
                </h2>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {[
                    { label: "Detected Emotion", value: result?.emotion || "Pending" },
                    {
                      label: "Pitch Status",
                      value:
                        result?.toneProfile?.status || currentPitchStatus.status,
                    },
                    {
                      label: "Voice Style",
                      value: result?.voiceStyle || "Pending",
                    },
                    {
                      label: "Rate Status",
                      value: currentRateStatus.status,
                    },
                    {
                      label: "Volume Status",
                      value: currentVolumeStatus.status,
                    },
                    {
                      label: "Sentiment Score",
                      value:
                        result?.sentimentScore !== undefined
                          ? result.sentimentScore.toFixed(3)
                          : "Pending",
                    },
                    {
                      label: "Applied Pitch",
                      value:
                        result?.appliedParameters?.pitch !== undefined
                          ? result.appliedParameters.pitch.toFixed(2)
                          : "Pending",
                    },
                    {
                      label: "Applied Rate",
                      value:
                        result?.appliedParameters?.rate !== undefined
                          ? result.appliedParameters.rate.toFixed(2)
                          : "Pending",
                    },
                    {
                      label: "Applied Volume",
                      value:
                        result?.appliedParameters?.volume !== undefined
                          ? result.appliedParameters.volume.toFixed(2)
                          : "Pending",
                    },
                    {
                      label: "Audio Processing",
                      value: result?.processingMode || "Pending",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[1.5rem] border border-white/10 bg-white/5 p-4"
                    >
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                        {item.label}
                      </p>
                      <p className="mt-2 text-lg font-semibold text-white">{item.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 rounded-[1.5rem] border border-cyan-300/15 bg-cyan-300/5 p-4 text-sm leading-7 text-slate-300">
                  {result?.summary
                    ? `${result.toneProfile?.description || currentPitchStatus.description} ${currentRateStatus.description} ${currentVolumeStatus.description}`
                    : `${currentPitchStatus.description} ${currentRateStatus.description} ${currentVolumeStatus.description}`}
                </div>

                <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-slate-950/35 p-5 text-sm leading-7 text-slate-300">
                  {result?.summary ||
                    "The dashboard will summarize the detected emotion and the vocal settings chosen by the backend once audio is generated."}
                </div>
              </article>
            ) : null}

            {activeTab === "instructions" ? (
              <article className="glass-panel rounded-[2rem] p-6 md:p-8">
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                  Instructions
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  How this system works
                </h2>

                <div className="mt-6 overflow-hidden rounded-[1.5rem] border border-white/10">
                  <table className="w-full border-collapse text-left text-sm text-slate-200">
                    <thead className="bg-white/10 text-slate-100">
                      <tr>
                        <th className="px-4 py-4 font-semibold">Step</th>
                        <th className="px-4 py-4 font-semibold">What Happens</th>
                        <th className="px-4 py-4 font-semibold">Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        [
                          "1. Enter text",
                          "The user types a message in the dashboard text area.",
                          "The message is prepared for emotional speech generation.",
                        ],
                        [
                          "2. Send request",
                          "React sends text, pitch, rate, and volume values to FastAPI.",
                          "Backend receives the full voice request.",
                        ],
                        [
                          "3. Detect emotion",
                          "VADER analyzes the text sentiment.",
                          "Text is labeled Happy, Neutral, or Frustrated.",
                        ],
                        [
                          "4. Map voice",
                          "Backend blends emotion presets with slider values.",
                          "Pitch, rate, and volume become applied voice parameters.",
                        ],
                        [
                          "5. Generate audio",
                          "gTTS creates the base speech and ffmpeg shapes tone, speed, and loudness.",
                          "An expressive MP3 file is produced.",
                        ],
                        [
                          "6. Return output",
                          "FastAPI returns the audio URL and detected details.",
                          "Frontend shows playback, download, and summaries.",
                        ],
                      ].map((row) => (
                        <tr key={row[0]} className="border-t border-white/10 bg-white/5 align-top">
                          <td className="px-4 py-4 font-semibold text-white">{row[0]}</td>
                          <td className="px-4 py-4 text-slate-300">{row[1]}</td>
                          <td className="px-4 py-4 text-slate-300">{row[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </article>
            ) : null}

            {activeTab === "volume" ? (
              <article className="glass-panel rounded-[2rem] p-6 md:p-8">
                <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
                  Volume
                </p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                  Dedicated volume behavior
                </h2>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Live Volume Status
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      {currentVolumeStatus.status}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      {currentVolumeStatus.description}
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
                      Applied Volume
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-white">
                      {result?.appliedParameters?.volume !== undefined
                        ? result.appliedParameters.volume.toFixed(2)
                        : controls.volume.toFixed(2)}
                    </p>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      The backend uses ffmpeg volume filtering so louder and softer output are both reflected in the final audio.
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-[1.75rem] border border-white/10 bg-slate-950/35 p-5 text-sm leading-7 text-slate-300">
                  Volume is handled separately from pitch and rate. Lower values make the speech softer, while higher values make it stronger and more present in playback.
                </div>
              </article>
            ) : null}
          </section>
        </section>
      </div>
    </main>
  );
}

export default DashboardPage;
