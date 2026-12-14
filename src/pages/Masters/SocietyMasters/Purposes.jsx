
import SocietyMasterCrud from './SocietyMasterCrud'

export default function Purposes() {
  return (
    <SocietyMasterCrud
      title="Purposes"
      endpoint="/society-masters/purposes"
      fields={[
        { name: 'name', label: 'Purpose Name', required: true },
        { name: 'code', label: 'Purpose Code' },
        { name: 'description', label: 'Description' },
      ]}
    />
  )
}
