
import SocietyMasterCrud from './SocietyMasterCrud'

export default function DocumentType() {
  return (
    <SocietyMasterCrud
      title="Document Type"
      endpoint="/society-masters/document-types"
      fields={[
        {
          name: 'name',
          label: 'Document Type Name',
          required: true,
        },
        {
          name: 'code',
          label: 'Document Code',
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
