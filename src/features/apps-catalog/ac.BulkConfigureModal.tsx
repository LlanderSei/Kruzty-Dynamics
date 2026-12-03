import React, { useState } from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { AppActivityTypeSelection, AppStatusSelection } from '../../types'
import { PLATFORM_OPTIONS } from './ac.shared'

export interface BulkConfig {
  enabled: boolean | 'keep'
  activityType: AppActivityTypeSelection | 'keep'
  activityStatus: AppStatusSelection | 'keep'
  platform: string | 'keep'
}

interface BulkConfigureModalProps {
  open: boolean
  selectedCount: number
  onClose: () => void
  onApply: (config: BulkConfig) => void
}

export const BulkConfigureModal: React.FC<BulkConfigureModalProps> = ({
  open,
  selectedCount,
  onClose,
  onApply,
}) => {
  const { t } = useTranslation()
  const [toggleState, setToggleState] = useState<boolean | 'keep'>('keep')
  const [activityType, setActivityType] = useState<AppActivityTypeSelection | 'keep'>('keep')
  const [activityStatus, setActivityStatus] = useState<AppStatusSelection | 'keep'>('keep')
  const [platform, setPlatform] = useState<string | 'keep'>('keep')

  const labelStyle = 'font-semibold text-xs shrink-0'
  const selectWrapper = 'w-48 sm:w-56 shrink-0'

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={`${t.subPages.application.catalogue.modal.bulkConfigure.title} (${selectedCount} ${t.pluralization.app.plural})`}
      subtitle={t.subPages.application.catalogue.modal.bulkConfigure.subtitle}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose}>
            {t.buttons.cancel}
          </Button>
          <Button
            size="sm"
            variant="primary"
            onClick={() => onApply({
              enabled: toggleState,
              activityType,
              activityStatus,
              platform,
            })}
          >
            {t.buttons.stageChanges}
          </Button>
        </div>
      }
    >
      <div className="divide-y text-xs" style={{ borderColor: 'var(--color-border)' }}>
        {/* Bulk Toggle Status */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className={labelStyle}>{t.labels.presenceToggle}</label>
          <div className={selectWrapper}>
            <Select
              value={toggleState === 'keep' ? 'keep' : toggleState ? 'enable' : 'disable'}
              onChange={e =>
                setToggleState(
                  e.target.value === 'keep' ? 'keep' : e.target.value === 'enable'
                )
              }
              fullWidth={true}
            >
              <option value="keep">{t.choices.keepCurrent}</option>
              <option value="enable">{t.choices.enableAll}</option>
              <option value="disable">{t.choices.disableAll}</option>
            </Select>
          </div>
        </div>

        {/* Bulk Activity Type */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className={labelStyle}>{t.labels.activityType}</label>
          <div className={selectWrapper}>
            <Select
              value={activityType}
              onChange={e =>
                setActivityType(
                  e.target.value === 'keep' ? 'keep' : (e.target.value as AppActivityTypeSelection)
                )
              }
              fullWidth={true}
            >
              <option value="keep">{t.choices.keepCurrent}</option>
              <option value="global">{t.choices.globalDefault}</option>
              <option value={0}>{t.choices.activityType.playing}</option>
              <option value={2}>{t.choices.activityType.listening}</option>
              <option value={3}>{t.choices.activityType.watching}</option>
              <option value={5}>{t.choices.activityType.competing}</option>
            </Select>
          </div>
        </div>

        {/* Bulk Activity Status */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className={labelStyle}>{t.labels.activityStatus}</label>
          <div className={selectWrapper}>
            <Select
              value={activityStatus}
              onChange={e =>
                setActivityStatus(
                  e.target.value === 'keep' ? 'keep' : (e.target.value as AppStatusSelection)
                )
              }
              fullWidth={true}
            >
              <option value="keep">{t.choices.keepCurrent}</option>
              <option value="global">{t.choices.globalDefault}</option>
              <option value="online">{t.choices.activityStatus.online}</option>
              <option value="idle">{t.choices.activityStatus.idle}</option>
              <option value="dnd">{t.choices.activityStatus.dnd}</option>
              <option value="offline">{t.choices.activityStatus.offline}</option>
              <option value="invisible">{t.choices.activityStatus.invisible}</option>
              <option value="streaming">{t.choices.activityStatus.streaming}</option>
            </Select>
          </div>
        </div>

        {/* Bulk Platform Type */}
        <div className="flex items-center justify-between gap-4 py-3">
          <label className={labelStyle}>{t.labels.platformType}</label>
          <div className={selectWrapper}>
            <Select
              value={platform}
              onChange={e => setPlatform(e.target.value)}
              fullWidth={true}
            >
              <option value="keep">{t.choices.keepCurrent}</option>
              {PLATFORM_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
            </Select>
          </div>
        </div>
      </div>
    </Modal>
  )
}