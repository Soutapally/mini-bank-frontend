
import SocietyMasterCrud from './SocietyMasterCrud'

export default function MemberCategory() {
  return (
    <SocietyMasterCrud
      title="Member Category"
      endpoint="/society-masters/member-category"
      fields={[
        {
          name: 'name',
          label: 'Member Category Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Category Code',
        },
        {
          name: 'description',
          label: 'Description',
          type: 'textarea',
        },
      ]}
    />
  )
}
