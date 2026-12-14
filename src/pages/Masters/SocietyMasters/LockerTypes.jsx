
import SocietyMasterCrud from './SocietyMasterCrud'

export default function LockerTypes() {
  return (
    <SocietyMasterCrud
      title="Locker Types"
      endpoint="/society-masters/locker-types"
      fields={[
        { name: 'name', label: 'Locker Type Name', required: true },
        { name: 'code', label: 'Locker Type Code' },
        { name: 'description', label: 'Description' },
      ]}
    />
  )
}
