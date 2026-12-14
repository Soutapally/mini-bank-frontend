import GeneralMasterCrud from './GeneralMasterCrud'

export default function City() {
  return (
    <GeneralMasterCrud
      title="City"
      masterType="city"
      allowImport={true}
      fields={[
        {
          name: 'name',
          label: 'City Name',
          required: true,
        },
        {
          name: 'code',
          label: 'City Code',
        },
        {
          name: 'parent_id',
          label: 'Taluk',
          type: 'parent',
          parentType: 'taluk',
          required: true,
        },
      ]}
    />
  )
}