// `columns` are the headings. Pass the rows as <tr> children.
export function AdminTable({ label, columns, children }) {
  return (
    // A focusable box lets keyboard users scroll a wide table on a small screen.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-x-auto rounded-xl border border-border bg-surface"
    >
      <table className="w-full text-left whitespace-nowrap [&_td]:px-4 [&_td]:py-3 [&_th]:px-4 [&_th]:py-3">
        <thead className="border-b border-border text-sm text-muted">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  )
}
