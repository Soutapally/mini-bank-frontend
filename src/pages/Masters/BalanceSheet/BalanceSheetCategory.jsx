
import { useParams } from 'react-router-dom'

export default function BalanceSheetCategory() {
  const { type, category } = useParams()

  const title = category
    .split('-')
    .map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(' ')

  const groupTitle =
    type === 'assets' ? 'Assets' : 'Liabilities'

  return (
    <div>
      <div className="ph">
        <div>
          <div className="bc">
            Masters / Balance Sheet / {groupTitle}
          </div>

          <h1>{title}</h1>

          <p className="mu">
            Manage {title} accounts here.
          </p>
        </div>
      </div>
    </div>
  )
}
