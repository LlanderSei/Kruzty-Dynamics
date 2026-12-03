import React from 'react'
import { LayoutGrid, FileEdit, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from '../../i18n/useTranslation'

interface AppPresenceCardProps {
  onNavigateToCatalogue?: () => void
  onNavigateToAppStatusFields?: () => void
  onNavigateToAppPresenceConfig?: () => void
}

export const AppPresenceCard: React.FC<AppPresenceCardProps> = ({
  onNavigateToCatalogue,
  onNavigateToAppStatusFields,
  onNavigateToAppPresenceConfig,
}) => {
  const { t } = useTranslation()

  const iconButtonStyle = {
    backgroundColor: 'var(--color-bg-elevated)',
    borderColor: 'var(--color-border)',
    color: 'var(--color-text-muted)',
  } as const

  return (
    <div
      className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors"
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: 'var(--color-border)',
      }}
    >
      <div className="flex-1 min-w-0 pr-2">
        <h3 className="text-xs font-bold tracking-tight">{t.pages.service.body.application.title}</h3>
        <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
          {t.pages.service.body.application.desc}
        </p>
      </div>

      {/* 3 Right-anchored Icon Buttons */}
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onNavigateToCatalogue}
          className="p-2 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
          style={iconButtonStyle}
          title={t.pages.service.body.buttons.applicationCatalogue}
          aria-label={t.pages.service.body.buttons.applicationCatalogue}
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onNavigateToAppStatusFields}
          className="p-2 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
          style={iconButtonStyle}
          title={t.pages.service.body.buttons.statusFieldConfig}
          aria-label={t.pages.service.body.buttons.statusFieldConfig}
        >
          <FileEdit className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onNavigateToAppPresenceConfig}
          className="p-2 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
          style={iconButtonStyle}
          title={t.pages.service.body.buttons.presenceConfiguration}
          aria-label={t.pages.service.body.buttons.presenceConfiguration}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}