
import SocietyMasterCrud from './SocietyMasterCrud'

export default function AccountNo() {
  return (
    <SocietyMasterCrud
      title="Account No"
      endpoint="/society-masters/account-nos"
      fields={[
        {
          name: 'name',
          label: 'Account Number',
          required: true,
        },
        {
          name: 'code',
          label: 'Account Code',
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
