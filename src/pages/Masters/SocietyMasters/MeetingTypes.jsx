
import SocietyMasterCrud from './SocietyMasterCrud'

export default function MeetingTypes() {
  return (
    <SocietyMasterCrud
      title="Meeting Types"
      endpoint="/society-masters/meeting-types"
      fields={[
        { name: 'name', label: 'Meeting Type Name', required: true },
        { name: 'code', label: 'Meeting Type Code' },
        { name: 'description', label: 'Description' },
      ]}
    />
  )
}
