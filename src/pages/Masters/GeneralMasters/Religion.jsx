
import GeneralMasterCrud from './GeneralMasterCrud'

export default function Religion() {
  return (
    <GeneralMasterCrud
      title="Religion"
      masterType="religion"
      fields={[
        {
          name: 'name',
          label: 'Religion Name',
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
