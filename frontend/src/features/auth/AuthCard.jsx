export function AuthCard({ title, footer, children }) {
  return (
    <div className="mx-auto max-w-md rounded-xl border border-border bg-surface p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
      <p className="mt-6 text-center text-sm text-muted">{footer}</p>
    </div>
  )
}
