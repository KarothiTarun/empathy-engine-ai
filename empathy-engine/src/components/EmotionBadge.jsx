const styles = {
  Happy: "bg-emerald-400/15 text-emerald-200 border-emerald-300/30",
  Neutral: "bg-sky-400/15 text-sky-200 border-sky-300/30",
  Frustrated: "bg-rose-400/15 text-rose-200 border-rose-300/30",
};

function EmotionBadge({ emotion = "Waiting" }) {
  return (
    <span
      className={`inline-flex rounded-full border px-4 py-2 text-sm font-semibold ${
        styles[emotion] || "border-white/15 bg-white/10 text-slate-200"
      }`}
    >
      {emotion}
    </span>
  );
}

export default EmotionBadge;
