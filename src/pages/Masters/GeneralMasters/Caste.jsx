import GeneralMasterCrud from './GeneralMasterCrud'

export default function Caste() {
  return (
    <GeneralMasterCrud
      title="Caste"
      masterType="caste"
      allowImport={true}
      fields={[
        {
          name: 'name',
          label: 'Caste Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Caste Code',
        },
        {
          name: 'parent_id',
          label: 'Caste Category',
          type: 'parent',
          parentType: 'caste-category',
          displayField: 'parent_name',
          required: true,
        },
        {
          name: 'religion_id',
          label: 'Religion',
          type: 'parent',
          parentType: 'religion',
          displayField: 'religion_name',
          required: true,
        },
      ]}
    />
  )
}