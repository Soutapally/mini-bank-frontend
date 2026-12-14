
import SocietyMasterCrud from './SocietyMasterCrud'

export default function Customers() {
  return (
    <SocietyMasterCrud
      title="Customers"
      endpoint="/society-masters/customers"
      fields={[
        {
          name: 'name',
          label: 'Customer Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Customer Code',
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
        {
          name: 'address',
          label: 'Address',
          type: 'textarea',
        },
      ]}
    />
  )
}
