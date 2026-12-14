
import SocietyMasterCrud from './SocietyMasterCrud'

export default function PropertyTypes() {
  return (
    <SocietyMasterCrud
      title="Property Types"
      endpoint="/society-masters/property-types"
      fields={[
        { name: 'name', label: 'Property Type Name', required: true },
        { name: 'code', label: 'Property Type Code' },
        { name: 'description', label: 'Description' },
      ]}
    />
  )
}
