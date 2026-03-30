export function BrandMark() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/10 shadow-[0_12px_32px_rgba(15,23,42,0.28)] backdrop-blur">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.45),_transparent_58%),linear-gradient(135deg,rgba(34,197,94,0.18),rgba(59,130,246,0.22))]" />
        <span className="relative text-lg font-semibold tracking-tight text-white">S</span>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200/80">StudyLoop</p>
        <p className="text-sm text-slate-300">Focused practice for JSON-powered quizzes</p>
      </div>
    </div>
  );
}
