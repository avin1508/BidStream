import { Price } from './components/ui/Price.jsx'

function App() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold text-accent">BidStream</h1>

      {/* Temporary preview, removed when routing is added */}
      <div className="mt-4 flex flex-col gap-2">
        <Price paise={150000} className="text-2xl font-bold" />
        <Price paise={10000000} className="text-accent" />
        <Price paise={150050} className="text-muted" />
      </div>
    </main>
  )
}

export default App
