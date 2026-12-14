
import SocietyMasterCrud from './SocietyMasterCrud'

export default function LockerNos() {
  return (
    <SocietyMasterCrud
      title="Locker Nos"
      endpoint="/society-masters/locker-nos"
      fields={[
        {
          name: 'name',
          label: 'Locker Number',
          required: true,
        },
        {
          name: 'code',
          label: 'Locker Code',
        },
        {
          name: 'description',
          label: 'Description',
        },
      ]}
    />
  )
}
