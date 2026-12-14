import SocietyMasterCrud from './SocietyMasterCrud'

export default function PenalInterestTypes() {
  return (
    <SocietyMasterCrud
      title="Penal Interest Types"
      endpoint="/society-masters/penal-interest-types"
      fields={[
        {
          name: 'name',
          label: 'Penal Interest Type',
          type: 'text',
          required: true,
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