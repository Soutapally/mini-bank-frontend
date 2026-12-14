
import { useParams } from 'react-router-dom'

export default function ProfitLossCategory() {
  const { type, category } = useParams()

  const title = (category || '')
    .split('-')
    .map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ')

  const groupTitle =
    type === 'expenses' ? 'Expenses' : 'Incomes'

  return (
    <div>
      <div className="ph">
        <div>
          <div className="bc">
            Masters / Profit & Loss / {groupTitle}
          </div>

          <h1>{title}</h1>

          <p className="mu">
            Manage {title} accounts here.
          </p>
        </div>
      </div>

      <div className="cd">
        <h2>{title} Management</h2>

        <p className="mu">
          This page is for managing {title} records.
        </p>
      </div>
    </div>
  )
}
