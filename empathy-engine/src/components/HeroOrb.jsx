function HeroOrb() {
  return (
    <div className="relative hidden lg:block">
      <div className="absolute inset-0 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="glass-panel relative flex h-[420px] w-[420px] animate-float items-center justify-center rounded-full">
        <div className="absolute h-72 w-72 rounded-full border border-cyan-300/30" />
        <div className="absolute h-52 w-52 rounded-full border border-fuchsia-300/30" />
        <div className="absolute h-32 w-32 rounded-full bg-gradient-to-br from-cyan-300 to-fuchsia-400 opacity-80 blur-sm" />
        <div className="relative z-10 text-center">
          <p className="font-display text-4xl font-semibold text-white">
            Feel the tone
          </p>
          <p className="mt-3 max-w-xs text-sm text-slate-300">
            Turning plain text into a voice response shaped by detected emotion.
          </p>
        </div>
      </div>
    </div>
  );
}

export default HeroOrb;
