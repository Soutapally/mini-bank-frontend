
import SocietyMasterCrud from './SocietyMasterCrud'

export default function LandTypes() {
  return (
    <SocietyMasterCrud
      title="Land Types"
      endpoint="/society-masters/land-types"
      fields={[
        {
          name: 'name',
          label: 'Land Type Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Land Type Code',
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
        },
      ]}
    />
  )
}
