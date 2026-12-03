import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { ActivityType, DiscordStatus } from '../../types'

interface GlobalDefaultsModalProps {
  open: boolean
  activityType: ActivityType
  activityStatus: DiscordStatus
  onClose: () => void
  onActivityTypeChange: (value: ActivityType) => void
  onActivityStatusChange: (value: DiscordStatus) => void
}

export const GlobalDefaultsModal: React.FC<GlobalDefaultsModalProps> = ({
  open,
  activityType,
  activityStatus,
  onClose,
  onActivityTypeChange,
  onActivityStatusChange,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.globalDefaults.title}
      subtitle={t.pages.settings.appPreferences.globalDefaults.desc}
    >
      <div className="space-y-4 text-xs">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.modals.settings.globalDefaults.note}
        </p>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-base)' }}>
              {t.modals.settings.globalDefaults.activityType}
            </label>
            <Select
              value={String(activityType)}
              onChange={e => onActivityTypeChange(Number(e.target.value) as ActivityType)}
              fullWidth={true}
            >
              <option value={0}>{t.choices.activityType.playing}</option>
              <option value={2}>{t.choices.activityType.listening}</option>
              <option value={3}>{t.choices.activityType.watching}</option>
              <option value={5}>{t.choices.activityType.competing}</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-base)' }}>
              {t.modals.settings.globalDefaults.activityStatus}
            </label>
            <Select
              value={activityStatus}
              onChange={e => onActivityStatusChange(e.target.value as DiscordStatus)}
              fullWidth={true}
            >
              <option value="online">{t.choices.activityStatus.online}</option>
              <option value="idle">{t.choices.activityStatus.idle}</option>
              <option value="dnd">{t.choices.activityStatus.dnd}</option>
              <option value="offline">{t.choices.activityStatus.offline}</option>
              <option value="invisible">{t.choices.activityStatus.invisible}</option>
              <option value="streaming">{t.choices.activityStatus.streaming}</option>
            </Select>
          </div>
        </div>

        <div className="pt-2">
          <Button variant="primary" className="w-full" onClick={onClose}>
            {t.buttons.done}
          </Button>
        </div>
      </div>
    </Modal>
  )
}