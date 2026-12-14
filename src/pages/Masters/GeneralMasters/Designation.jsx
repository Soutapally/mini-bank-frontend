
import GeneralMasterCrud from './GeneralMasterCrud'

export default function Designation() {
  return (
    <GeneralMasterCrud
      title="Designation"
      masterType="designation"
      fields={[
        {
          name: 'name',
          label: 'Designation Name',
          required: true,
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
