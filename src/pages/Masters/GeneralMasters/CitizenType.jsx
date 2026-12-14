
import GeneralMasterCrud from './GeneralMasterCrud'

export default function CitizenType() {
  return (
    <GeneralMasterCrud
      title="Citizen Type"
      masterType="citizen-type"
      fields={[
        {
          name: 'name',
          label: 'Citizen Type Name',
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
