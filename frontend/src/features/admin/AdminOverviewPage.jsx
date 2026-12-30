import { sampleAdminOverview } from '../../sampleData.js'
import { AdminOverview } from './AdminOverview.jsx'

export function AdminOverviewPage() {
  return (
    <>
      <h2 className="mb-4 text-xl font-semibold">Overview</h2>
      {/* UI phase only: the API step replaces the sample with GET /admin/overview. */}
      <AdminOverview status="succeeded" overview={sampleAdminOverview} />
    </>
  )
}
