
import GeneralMasterCrud from './GeneralMasterCrud'

export default function CasteCategory() {
  return (
    <GeneralMasterCrud
      title="Caste Category"
      masterType="caste-category"
      fields={[
        {
          name: 'name',
          label: 'Caste Category Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Category Code',
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
