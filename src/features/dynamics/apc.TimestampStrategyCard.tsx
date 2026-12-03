import React from 'react'
import { HelpCircle, Clock } from 'lucide-react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { AppTimestampMode } from '../../types'

interface TimestampStrategyCardProps {
  strategy: AppTimestampMode
  customDateTime: string
  onStrategyChange: (value: AppTimestampMode) => void
  onCustomDateTimeChange: (value: string) => void
  onHelp: () => void
}

export const TimestampStrategyCard: React.FC<TimestampStrategyCardProps> = ({
  strategy,
  customDateTime,
  onStrategyChange,
  onCustomDateTimeChange,
  onHelp,
}) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className="text-xs font-bold block">{t.subPages.application.presenceConfig.timestampStrategy.title}</span>
          <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.application.presenceConfig.timestampStrategy.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={onHelp}
          className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          title={t.subPages.application.presenceConfig.timestampStrategy.help}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      <Select
        value={strategy}
        onChange={e => onStrategyChange(e.target.value as AppTimestampMode)}
        fullWidth={true}
      >
        <option value="persistent">{t.choices.timestampStrategy.persistent}</option>
        <option value="reset">{t.choices.timestampStrategy.resetOnLaunch}</option>
        <option value="custom">{t.choices.timestampStrategy.customFixedTime}</option>
      </Select>

      {strategy === 'custom' && (
        <div
          className="p-3 rounded-xl border space-y-2 mt-2 animate-in fade-in duration-150"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[var(--color-accent)]" />
            <span className="text-[11px] font-semibold text-[var(--color-accent)]">
              {t.subPages.application.presenceConfig.timestampStrategy.fixedStart}
            </span>
          </div>
          <input
            type="datetime-local"
            value={customDateTime}
            onChange={e => onCustomDateTimeChange(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border text-xs focus:outline-hidden"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-base)',
            }}
          />
        </div>
      )}
    </div>
  )
}