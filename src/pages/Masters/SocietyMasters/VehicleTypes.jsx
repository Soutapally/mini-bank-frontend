
import SocietyMasterCrud from './SocietyMasterCrud'

export default function VehicleTypes() {
  return (
    <SocietyMasterCrud
      title="Vehicle Types"
      endpoint="/society-masters/vehicle-types"
      fields={[
        { name: 'name', label: 'Vehicle Type Name', required: true },
        { name: 'code', label: 'Vehicle Type Code' },
        { name: 'description', label: 'Description' },
      ]}
    />
  )
}
