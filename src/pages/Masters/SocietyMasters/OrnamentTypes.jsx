
import SocietyMasterCrud from './SocietyMasterCrud'

export default function OrnamentTypes() {
  return (
    <SocietyMasterCrud
      title="Ornament Types"
      endpoint="/society-masters/ornament-types"
      fields={[
        {
          name: 'name',
          label: 'Ornament Type Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Ornament Code',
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
