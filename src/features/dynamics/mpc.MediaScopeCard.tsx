import React from 'react'
import { Select } from '../../components/Select'
import { useTranslation } from '../../i18n/useTranslation'
import type { MediaDetectionScope } from '../../types'

interface MediaScopeCardProps {
  scope: MediaDetectionScope
  onChange: (value: MediaDetectionScope) => void
}

export const MediaScopeCard: React.FC<MediaScopeCardProps> = ({ scope, onChange }) => {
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
        <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.mediaScope.title}</span>
        <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.media.presenceConfig.mediaScope.desc}
        </p>
      </div>

      <Select
        value={scope}
        onChange={e => onChange(e.target.value as MediaDetectionScope)}
        fullWidth={true}
      >
        <option value="all">{t.choices.mediaScope.allSessions}</option>
        <option value="enabled-only">{t.choices.mediaScope.enabledAppsOnly}</option>
      </Select>
    </div>
  )
}