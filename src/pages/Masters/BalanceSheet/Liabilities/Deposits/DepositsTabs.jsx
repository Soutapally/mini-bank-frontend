
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useApp } from '../../../../../context/appContext'
import PageHeader from '../../../../../components/common/PageHeader'

import DepositsConfigurationTable from './DepositsConfigurationTable'
import InterestRateDetailsTable from './InterestRateDetailsTable'
import FlexibleDepositDetailsTable from './FlexibleDepositDetailsTable'

import DepositsConfiguration from './DepositsForm'
import InterestRateDetails from './InterestRateDetails'
import FlexibleDepositDetails from './FlexibleDepositDetails'

const CATEGORY = 'deposits'

const TABS = [
  { id: 'configuration', label: 'Deposits Configuration' },
  { id: 'interest-rates', label: 'Interest Rate Details' },
  { id: 'flexible-deposits', label: 'Flexible Deposits Details' },
]

const getDetails = (record) => {
  if (!record?.details) return {}

  if (typeof record.details === 'object') {
    return record.details
  }

  try {
    return JSON.parse(record.details)
  } catch {
    return {}
  }
}

export default function DepositsTabs() {
  const [showForm, setShowForm] = useState(false)

  // Add mode or edit mode
  const [isEditMode, setIsEditMode] = useState(false)

  const [activeTab, setActiveTab] = useState('configuration')

  const [selectedDeposit, setSelectedDeposit] = useState(null)

  const [editingRecord, setEditingRecord] = useState(null)

  const [editingChildRecord, setEditingChildRecord] = useState(null)

  const [showChildForm, setShowChildForm] = useState(false)

  const {
    liabilities = [],
    loadLiabilities,
    updateLiability,
    addLiability,
    deleteLiability,
  } = useApp()

  // Load deposit records
  const loadData = useCallback(async () => {
    await loadLiabilities(CATEGORY)
  }, [loadLiabilities])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Prepare deposit records
  const depositRecords = useMemo(() => {
    return liabilities
      .filter(record => record.category === CATEGORY)
      .map(record => ({
        ...record,
        details: getDetails(record),
      }))
  }, [liabilities])

  // Configuration records
  const configurationRecords = depositRecords.filter(
    record => record.details.record_type === 'configuration'
  )

  // Interest rate records
  const interestRateRecords = depositRecords.filter(
    record => record.details.record_type === 'interest-rate'
  )

  // Flexible deposit records
  const flexibleDepositRecords = depositRecords.filter(
    record => record.details.record_type === 'flexible-deposit'
  )

  // Child records belonging to selected configuration
  const selectedInterestRates = interestRateRecords.filter(
    record =>
      Number(record.deposit_configuration_id) ===
      Number(selectedDeposit?.id)
  )

  const selectedFlexibleDeposits = flexibleDepositRecords.filter(
    record =>
      Number(record.deposit_configuration_id) ===
      Number(selectedDeposit?.id)
  )

  // Save configuration or child record
  const handleSave = async (recordType, details) => {
    const isConfiguration = recordType === 'configuration'

    const isEditing = isConfiguration
      ? !!editingRecord
      : !!editingChildRecord

    const parentId = isConfiguration
      ? null
      : selectedDeposit?.id

    if (!isConfiguration && !parentId) {
      alert('Please save the deposit configuration first.')
      return false
    }

    const payload = {
      category: CATEGORY,

      master_name: isConfiguration
        ? details.deposit_type
        : recordType === 'interest-rate'
          ? `Interest Rate ${details.interest_rate || ''}%`
          : `Flexible Deposit ${details.deposit_amount || ''}`,

      short_name: null,
      description: null,
      opening_balance: 0,

      details: {
        ...details,
        record_type: recordType,
      },

      deposit_configuration_id: parentId,
    }

    const recordId = isConfiguration
      ? editingRecord?.id
      : editingChildRecord?.id

    const success = isEditing
      ? await updateLiability(recordId, payload)
      : await addLiability(payload)

    if (!success) return false

    await loadData()

    if (isConfiguration) {
      if (isEditing) {
        // Keep the edited configuration selected
        const updatedDeposit = {
          ...editingRecord,
          master_name: payload.master_name,
          details: payload.details,
        }

        setEditingRecord(updatedDeposit)
        setSelectedDeposit(updatedDeposit)
      } else {
        // New configuration saved.
        // Return to the main deposits page.
        handleCancel()
      }
    } else {
      // Child record saved.
      setEditingChildRecord(null)
      setShowChildForm(false)
    }

    return true
  }

  // Add new configuration
  const handleAddConfiguration = () => {
    setIsEditMode(false)

    setSelectedDeposit(null)
    setEditingRecord(null)
    setEditingChildRecord(null)

    setActiveTab('configuration')
    setShowChildForm(false)
    setShowForm(true)
  }

  // Edit existing configuration
  const handleEditConfiguration = (record) => {
    setIsEditMode(true)

    setSelectedDeposit(record)
    setEditingRecord(record)
    setEditingChildRecord(null)

    setActiveTab('configuration')
    setShowChildForm(false)
    setShowForm(true)
  }

  // Add interest rate / flexible deposit
  const handleAddChild = () => {
    if (!selectedDeposit?.id) {
      alert('Please save the deposit configuration first.')
      return
    }

    setEditingChildRecord(null)
    setShowChildForm(true)
  }

  // Edit child record
  const handleEditChild = (record) => {
    setEditingChildRecord(record)
    setShowChildForm(true)
  }

  // Delete record
  const handleDelete = async (record) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${record.master_name}"?`
    )

    if (!confirmed) return

    await deleteLiability(record.id, CATEGORY)
    await loadData()
  }

  // Cancel child form
  const handleCancelChild = () => {
    setShowChildForm(false)
    setEditingChildRecord(null)
  }

  // Return to main deposits page
  const handleCancel = () => {
    setShowForm(false)
    setIsEditMode(false)

    setShowChildForm(false)

    setEditingRecord(null)
    setEditingChildRecord(null)

    setSelectedDeposit(null)
    setActiveTab('configuration')
  }

  return (
    <>
      <PageHeader
        breadcrumb="Masters / Balance Sheet / Liabilities / Deposits"
        title="Deposits"
        subtitle="Manage deposit configurations and interest details"
      />

      <div className="cd m">

        {/* MAIN DEPOSITS PAGE */}
        {!showForm && (
          <>
            <div className="deposit-tab-actions">
              <button
                type="button"
                className="btn p"
                onClick={handleAddConfiguration}
              >
                + Add Deposit Configuration
              </button>
            </div>

            <div className="deposit-tab-content">
              <DepositsConfigurationTable
                records={configurationRecords}
                onEdit={handleEditConfiguration}
                onDelete={handleDelete}
              />
            </div>
          </>
        )}

        {/* DEPOSIT CONFIGURATION EDITOR */}
        {showForm && (
          <div className="deposit-editor">

            <div
              className="fl m"
              style={{
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3>
                {isEditMode
                  ? `Edit ${editingRecord?.master_name || 'Deposit Configuration'}`
                  : 'Add Deposit Configuration'}
              </h3>
            </div>

            {/* TABS - SHOW ONLY IN EDIT MODE */}
            {isEditMode && (
              <div className="deposit-tabs">
                {TABS.map(tab => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`deposit-tab ${
                      activeTab === tab.id ? 'active' : ''
                    }`}
                    onClick={() => {
                      setActiveTab(tab.id)
                      setShowChildForm(false)
                      setEditingChildRecord(null)
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {/* CONFIGURATION FORM */}
            {activeTab === 'configuration' && (
              <DepositsConfiguration
                editingRecord={isEditMode ? editingRecord : null}
                onSave={(details) =>
                  handleSave('configuration', details)
                }
                onCancel={handleCancel}
              />
            )}

            {/* INTEREST RATE DETAILS */}
            {isEditMode && activeTab === 'interest-rates' && (
              <div className="deposit-tab-content">

                {!showChildForm && (
                  <>
                    <div className="deposit-tab-actions">
                      <button
                        type="button"
                        className="btn p"
                        onClick={handleAddChild}
                      >
                        + Add Interest Rate
                      </button>
                    </div>

                    <InterestRateDetailsTable
                      records={selectedInterestRates}
                      onEdit={handleEditChild}
                      onDelete={handleDelete}
                    />
                  </>
                )}

                {showChildForm && (
                  <InterestRateDetails
                    editingRecord={editingChildRecord}
                    onSave={(details) =>
                      handleSave('interest-rate', details)
                    }
                    onCancel={handleCancelChild}
                  />
                )}

              </div>
            )}

            {/* FLEXIBLE DEPOSIT DETAILS */}
            {isEditMode && activeTab === 'flexible-deposits' && (
              <div className="deposit-tab-content">

                {!showChildForm && (
                  <>
                    <div className="deposit-tab-actions">
                      <button
                        type="button"
                        className="btn p"
                        onClick={handleAddChild}
                      >
                        + Add Flexible Deposit
                      </button>
                    </div>

                    <FlexibleDepositDetailsTable
                      records={selectedFlexibleDeposits}
                      onEdit={handleEditChild}
                      onDelete={handleDelete}
                    />
                  </>
                )}

                {showChildForm && (
                  <FlexibleDepositDetails
                    editingRecord={editingChildRecord}
                    onSave={(details) =>
                      handleSave('flexible-deposit', details)
                    }
                    onCancel={handleCancelChild}
                  />
                )}

              </div>
            )}

            {/* BACK BUTTON */}
            <div className="fl m">
              <button
                type="button"
                className="btn"
                onClick={handleCancel}
              >
                Back to Deposits
              </button>
            </div>

          </div>
        )}

      </div>
    </>
  )
}
