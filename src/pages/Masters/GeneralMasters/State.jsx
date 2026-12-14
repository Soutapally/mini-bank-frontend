
import GeneralMasterCrud from './GeneralMasterCrud'

export default function State() {
  return (
    <GeneralMasterCrud
      title="State"
      masterType="state"
      fields={[
        {
          name: 'name',
          label: 'State Name',
          required: true,
        },
        {
          name: 'code',
          label: 'State Code',
        },
      ]}
    />
  )
}
