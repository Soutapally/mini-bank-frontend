
import SocietyMasterCrud from './SocietyMasterCrud'

export default function Directors() {
  return (
    <SocietyMasterCrud
      title="Directors"
      endpoint="/society-masters/directors"
      fields={[
        {
          name: 'name',
          label: 'Director Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Director Code',
        },
        {
          name: 'designation',
          label: 'Designation',
        },
        {
          name: 'phone_number',
          label: 'Phone Number',
          type: 'tel',
        },
        {
          name: 'email',
          label: 'Email Address',
          type: 'email',
        },
      ]}
    />
  )
}
