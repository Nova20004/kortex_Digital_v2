export default function AdminLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Chargement…</span>
      <div className="h-16 w-72 rounded-2xl bg-slate-100 motion-safe:animate-pulse" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-32 rounded-3xl border border-[var(--color-border)] bg-white motion-safe:animate-pulse" />
        ))}
      </div>
      <div className="h-80 rounded-3xl border border-[var(--color-border)] bg-white motion-safe:animate-pulse" />
    </div>
  );
}
