import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-accent underline">
        Back to home
      </Link>
    </>
  )
}
