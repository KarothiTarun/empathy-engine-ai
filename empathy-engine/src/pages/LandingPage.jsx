import { Link } from "react-router-dom";
import HeroOrb from "../components/HeroOrb.jsx";

function LandingPage() {
  return (
    <main className="relative overflow-hidden px-6 py-8 text-white">
      <div className="absolute left-0 top-20 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="absolute bottom-10 right-0 h-64 w-64 rounded-full bg-fuchsia-400/10 blur-3xl" />

      <div className="mx-auto flex min-h-[92vh] max-w-7xl flex-col">
        <nav className="flex items-center justify-between rounded-full border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-xl">
          <div>
            <p className="font-display text-lg font-semibold">The Empathy Engine</p>
            <p className="text-xs text-slate-300">Emotion-aware text to speech</p>
          </div>
          <Link
            to="/dashboard"
            className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.02]"
          >
            Open Dashboard
          </Link>
        </nav>

        <section className="grid flex-1 items-center gap-12 py-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">
              Human-centered voice synthesis workflow
            </span>
            <h1 className="mt-8 max-w-3xl font-display text-5xl font-semibold leading-tight md:text-7xl">
              Build speech that sounds more{" "}
              <span className="bg-gradient-to-r from-cyan-200 via-white to-fuchsia-200 bg-clip-text text-transparent">
                emotionally aware
              </span>
              .
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Enter text, detect whether it feels Happy, Neutral, or Frustrated,
              map that emotion to voice behavior, and generate an MP3 response
              you can play or download instantly.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                to="/dashboard"
                className="rounded-full bg-gradient-to-r from-cyan-300 to-sky-400 px-6 py-4 text-sm font-semibold text-slate-950 shadow-glow transition hover:-translate-y-0.5"
              >
                Start Generating Audio
              </Link>
              <a
                href="#workflow"
                className="rounded-full border border-white/15 bg-white/5 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore Workflow
              </a>
            </div>
          </div>

          <HeroOrb />
        </section>

        <section
          id="workflow"
          className="grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl md:grid-cols-3"
        >
          {[
            {
              title: "1. Detect Emotion",
              body: "FastAPI receives the text and VADER classifies it as Happy, Neutral, or Frustrated.",
            },
            {
              title: "2. Map Voice Parameters",
              body: "The backend maps emotion to pitch, rate, and volume presets, with user slider overrides blended in.",
            },
            {
              title: "3. Return Playable MP3",
              body: "gTTS generates speech, the backend stores the MP3, and the frontend renders playback plus download controls.",
            },
          ].map((item) => (
            <article
              key={item.title}
              className="glass-panel rounded-[1.75rem] p-6"
            >
              <p className="font-display text-xl font-semibold text-white">
                {item.title}
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-300">{item.body}</p>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-6 rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl lg:grid-cols-[1fr_1fr]">
          <article className="glass-panel rounded-[1.75rem] p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
              Home Instructions
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white">
              Clear workflow in one place
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              The dashboard includes a separate Instructions tab in table format
              so you can quickly understand each processing step from text input
              to MP3 output.
            </p>
            <Link
              to="/dashboard"
              className="mt-6 inline-flex rounded-full bg-gradient-to-r from-cyan-300 to-sky-400 px-6 py-4 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5"
            >
              Open Instructions Tab
            </Link>
          </article>

          <article className="glass-panel rounded-[1.75rem] p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-200/80">
              Volume Section
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-white">
              Volume now has its own focus area
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">
              Volume is no longer hidden inside the general controls. The app
              now explains soft, balanced, and strong output separately so the
              user can understand loudness behavior more easily.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ["Soft", "Lower output for gentler playback"],
                ["Balanced", "Comfortable listening level"],
                ["Strong", "More present and fuller output"],
              ].map((item) => (
                <div
                  key={item[0]}
                  className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4"
                >
                  <p className="font-semibold text-white">{item[0]}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item[1]}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}

export default LandingPage;
