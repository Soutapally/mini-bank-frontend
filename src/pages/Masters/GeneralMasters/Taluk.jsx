
import GeneralMasterCrud from './GeneralMasterCrud'

export default function Taluk() {
  return (
    <GeneralMasterCrud
      title="Taluk"
      masterType="taluk"
      fields={[
        {
          name: 'name',
          label: 'Taluk Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Taluk Code',
        },
        {
          name: 'parent_id',
          label: 'District',
          type: 'parent',
          parentType: 'district',
          required: true,
        },
      ]}
    />
  )
}
