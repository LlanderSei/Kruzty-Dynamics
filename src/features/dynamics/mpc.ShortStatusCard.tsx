import React from 'react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { ShortStatusDisplay } from '../../types'

interface ShortStatusCardProps {
  value: ShortStatusDisplay
  onChange: (value: ShortStatusDisplay) => void
}

export const ShortStatusCard: React.FC<ShortStatusCardProps> = ({ value, onChange }) => {
  const { t } = useTranslation()

  return (
    <div
      className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div>
        <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.shortStatus.title}</span>
        <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.media.presenceConfig.shortStatus.desc}
        </p>
      </div>

      <Select
        value={value}
        onChange={e => onChange(e.target.value as ShortStatusDisplay)}
        fullWidth={true}
      >
        <option value="details">{t.choices.shortStatus.details}</option>
        <option value="state">{t.choices.shortStatus.state}</option>
        <option value="name">{t.choices.shortStatus.name}</option>
      </Select>
    </div>
  )
}