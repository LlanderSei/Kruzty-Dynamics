import React from 'react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { ActivityType, AppActivityTypeSelection, AppStatusSelection } from '../../types'
import { PLATFORM_OPTIONS } from './ac.shared'

interface FilterDrawerProps {
  enabledState: 'all' | 'enabled' | 'disabled'
  activityType: AppActivityTypeSelection | 'all'
  activityStatus: AppStatusSelection | 'all'
  platform: string | 'all'
  onEnabledStateChange: (value: 'all' | 'enabled' | 'disabled') => void
  onActivityTypeChange: (value: AppActivityTypeSelection | 'all') => void
  onActivityStatusChange: (value: AppStatusSelection | 'all') => void
  onPlatformChange: (value: string | 'all') => void
  onClose: () => void
}

export const FilterDrawer: React.FC<FilterDrawerProps> = ({
  enabledState,
  activityType,
  activityStatus,
  platform,
  onEnabledStateChange,
  onActivityTypeChange,
  onActivityStatusChange,
  onPlatformChange,
  onClose,
}) => {
  const { t } = useTranslation()

  return (
    <div
      className="px-4 py-3 border-t text-xs space-y-2.5 animate-in slide-in-from-top-1"
      style={{
        backgroundColor: 'var(--color-bg-elevated)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold" style={{ color: 'var(--color-text-muted)' }}>
          {t.labels.filterOptions}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-[11px] text-[var(--color-text-muted)] hover:underline cursor-pointer"
        >
          {t.buttons.close}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 items-center">
        <Select
          value={enabledState}
          onChange={e => onEnabledStateChange(e.target.value as 'all' | 'enabled' | 'disabled')}
          fullWidth={true}
        >
          <option value="all">{t.choices.allApps}</option>
          <option value="enabled">{t.choices.enabledOnly}</option>
          <option value="disabled">{t.choices.disabledOnly}</option>
        </Select>

        <Select
          value={activityType}
          onChange={e => {
            const value = e.target.value
            onActivityTypeChange(value === 'all' || value === 'global'
              ? value
              : Number(value) as ActivityType)
          }}
          fullWidth={true}
        >
          <option value="all">{t.choices.activityType.all}</option>
          <option value="global">{t.choices.globalDefault}</option>
          <option value={0}>{t.choices.activityType.playing}</option>
          <option value={2}>{t.choices.activityType.listening}</option>
          <option value={3}>{t.choices.activityType.watching}</option>
          <option value={5}>{t.choices.activityType.competing}</option>
        </Select>

        <Select
          value={activityStatus}
          onChange={e => onActivityStatusChange(e.target.value as AppStatusSelection | 'all')}
          fullWidth={true}
        >
          <option value="all">{t.choices.activityStatus.all}</option>
          <option value="global">{t.choices.globalDefault}</option>
          <option value="online">{t.choices.activityStatus.online}</option>
          <option value="idle">{t.choices.activityStatus.idle}</option>
          <option value="dnd">{t.choices.activityStatus.dnd}</option>
          <option value="offline">{t.choices.activityStatus.offline}</option>
          <option value="invisible">{t.choices.activityStatus.invisible}</option>
          <option value="streaming">{t.choices.activityStatus.streaming}</option>
        </Select>

        <Select
          value={platform}
          onChange={e => onPlatformChange(e.target.value)}
          fullWidth={true}
        >
          <option value="all">{t.choices.allPlatforms}</option>
          {PLATFORM_OPTIONS.map(p => <option key={p} value={p}>{p}</option>)}
        </Select>
      </div>
    </div>
  )
}