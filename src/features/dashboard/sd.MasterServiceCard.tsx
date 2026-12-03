import React from 'react'
import { Switch } from '../../components/Switch'
import { useTranslation } from '../../i18n/useTranslation'

interface MasterServiceCardProps {
  enabled: boolean
  onToggle: (next: boolean) => void
}

export const MasterServiceCard: React.FC<MasterServiceCardProps> = ({ enabled, onToggle }) => {
  const { t } = useTranslation()

  return (
    <div
      onClick={() => onToggle(!enabled)}
      className="w-full text-left p-4 rounded-2xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-[0.99] flex items-center justify-between gap-4"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: enabled ? 'var(--color-accent-border)' : 'var(--color-border)',
      }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold tracking-tight">{t.pages.service.body.service.title}</h2>
          {enabled && (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          )}
        </div>
        <p
          className="text-xs mt-1 font-medium transition-colors"
          style={{
            color: enabled ? '#22c55e' : 'var(--color-text-muted)',
          }}
        >
          {enabled ? t.pages.service.body.service.running : t.pages.service.body.service.stopped}
        </p>
      </div>

      <div className="shrink-0" onClick={e => e.stopPropagation()}>
        <Switch
          checked={enabled}
          onChange={onToggle}
          aria-label="Toggle Kruzty Dynamics Service"
        />
      </div>
    </div>
  )
}