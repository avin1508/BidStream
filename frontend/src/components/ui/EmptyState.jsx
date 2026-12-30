export function EmptyState({ title, children }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-12 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <div className="mt-3 text-muted">{children}</div>
    </div>
  )
}
