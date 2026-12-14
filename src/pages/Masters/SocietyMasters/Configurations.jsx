
import SocietyMasterCrud from './SocietyMasterCrud'

export default function Configurations() {
  return (
    <SocietyMasterCrud
      title="Configurations"
      endpoint="/society-masters/configurations"
      fields={[
        {
          name: 'name',
          label: 'Configuration Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Configuration Code',
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
