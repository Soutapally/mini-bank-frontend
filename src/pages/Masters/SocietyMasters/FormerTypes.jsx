
import SocietyMasterCrud from './SocietyMasterCrud'

export default function FormerTypes() {
  return (
    <SocietyMasterCrud
      title="Former Types"
      endpoint="/society-masters/former-types"
      fields={[
        {
          name: 'name',
          label: 'Former Type Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Former Type Code',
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
