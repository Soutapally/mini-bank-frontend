
import GeneralMasterCrud from './GeneralMasterCrud'

export default function District() {
  return (
    <GeneralMasterCrud
      title="District"
      masterType="district"
      fields={[
        {
          name: 'name',
          label: 'District Name',
          required: true,
        },
        {
          name: 'code',
          label: 'District Code',
        },
        {
          name: 'parent_id',
          label: 'State',
          type: 'parent',
          parentType: 'state',
          required: true,
        },
      ]}
    />
  )
}
