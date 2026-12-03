import React from 'react'
import { Switch } from '../../components/Switch'
import { useTranslation } from '../../i18n/useTranslation'

interface TimeRemainingCardProps {
  enabled: boolean
  onChange: (value: boolean) => void
}

export const TimeRemainingCard: React.FC<TimeRemainingCardProps> = ({ enabled, onChange }) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-colors"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex-1 min-w-0">
        <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.timeRemaining.title}</span>
        <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
          {enabled
            ? t.subPages.media.presenceConfig.timeRemaining.desc
            : t.subPages.media.presenceConfig.timeRemaining.appTimestamp}
        </p>
      </div>

      <div className="shrink-0">
        <Switch
          checked={enabled}
          onChange={onChange}
          aria-label={t.subPages.media.presenceConfig.timeRemaining.title}
        />
      </div>
    </div>
  )
}