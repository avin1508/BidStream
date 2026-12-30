import { Link } from 'react-router'

// Tabs that are links, so the open tab is part of the URL. `tabs` is a list of { value, label, to }.
export function TabLinks({ label, tabs, value }) {
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto border-b border-border">
      {tabs.map((tab) => {
        const isCurrent = tab.value === value
        return (
          <Link
            key={tab.value}
            to={tab.to}
            aria-current={isCurrent ? 'page' : undefined}
            className={`border-b-2 px-4 py-2 font-semibold whitespace-nowrap ${isCurrent ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-text'}`}
          >
            {tab.label}
          </Link>
        )
      })}
    </nav>
  )
}
