
import SocietyMasterCrud from './SocietyMasterCrud'

export default function MemberNo() {
  return (
    <SocietyMasterCrud
      title="Member No"
      endpoint="/society-masters/member-nos"
      fields={[
        {
          name: 'name',
          label: 'Member Number',
          required: true,
        },
        {
          name: 'code',
          label: 'Member Code',
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
