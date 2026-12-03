import React from 'react'
import { HelpCircle } from 'lucide-react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { PriorityMode } from '../../types'

interface MediaPriorityCardProps {
  mode: PriorityMode
  onChange: (value: PriorityMode) => void
  onHelp: () => void
}

export const MediaPriorityCard: React.FC<MediaPriorityCardProps> = ({ mode, onChange, onHelp }) => {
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
          <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.mediaPriority.title}</span>
          <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.media.presenceConfig.mediaPriority.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={onHelp}
          className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
          style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          title={t.subPages.media.presenceConfig.mediaPriority.help}
        >
          <HelpCircle className="w-3.5 h-3.5" />
        </button>
      </div>

      <Select
        value={mode}
        onChange={e => onChange(e.target.value as PriorityMode)}
        fullWidth={true}
      >
        <option value="priority-media">{t.choices.mediaPriority.priorityPlaying}</option>
        <option value="switches-between">{t.choices.mediaPriority.switchesBetween}</option>
      </Select>
    </div>
  )
}