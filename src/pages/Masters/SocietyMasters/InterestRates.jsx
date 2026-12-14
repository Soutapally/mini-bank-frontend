import SocietyMasterCrud from './SocietyMasterCrud'

export default function InterestRates() {
  return (
    <SocietyMasterCrud
      title="Interest Rates"
      endpoint="/society-masters/interest-rates"
      enableImport={true}
      fields={[
        {
          name: 'interest_rate',
          label: 'Interest Rate (%)',
          type: 'number',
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