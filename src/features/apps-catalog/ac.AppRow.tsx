import React from 'react'
import { Check, Sliders } from 'lucide-react'
import { Switch } from '../../components/Switch'
import { useTranslation } from '../../i18n/useTranslation'
import type { AppProfile } from '../../types'

interface AppRowProps {
  app: AppProfile
  icon: string | null
  isBatchMode: boolean
  isSelected: boolean
  onToggleSelect: (packageName: string) => void
  onCustomize: (app: AppProfile) => void
  onToggleEnabled: (packageName: string) => void
}

export const AppRow: React.FC<AppRowProps> = ({
  app,
  icon,
  isBatchMode,
  isSelected,
  onToggleSelect,
  onCustomize,
  onToggleEnabled,
}) => {
  const { t } = useTranslation()

  const activityTypeLabel = (value: AppProfile['activityType']): string => {
    switch (value) {
      case 'global': return t.choices.globalDefault
      case 2: return t.choices.activityType.listening
      case 3: return t.choices.activityType.watching
      case 5: return t.choices.activityType.competing
      default: return t.choices.activityType.playing
    }
  }

  return (
    <div
      onClick={() => {
        if (isBatchMode) onToggleSelect(app.packageName)
      }}
      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
        isBatchMode ? 'cursor-pointer active:scale-[0.99]' : ''
      }`}
      style={{
        backgroundColor: 'var(--color-bg-surface)',
        borderColor: isSelected
          ? 'var(--color-accent)'
          : 'var(--color-border)',
      }}
    >
      {/* Left: Optional Checkbox in Batch Mode */}
      {isBatchMode && (
        <div className="shrink-0 pl-1">
          <div
            className="w-5 h-5 rounded-md border flex items-center justify-center transition-colors"
            style={{
              backgroundColor: isSelected
                ? 'var(--color-accent)'
                : 'var(--color-bg-elevated)',
              borderColor: isSelected
                ? 'var(--color-accent)'
                : 'var(--color-border)',
              color: '#ffffff',
            }}
          >
            {isSelected && <Check className="w-3.5 h-3.5" />}
          </div>
        </div>
      )}

      {/* App Icon */}
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
        style={{
          backgroundColor: 'var(--color-bg-elevated)',
          borderColor: 'var(--color-border)',
        }}
      >
        {app.iconOverride || icon ? (
          <img
            src={app.iconOverride || icon!}
            alt={`${app.systemLabel} icon`}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
            {app.systemLabel.trim().charAt(0).toUpperCase() || '?'}
          </span>
        )}
      </div>

      {/* Projected Name + App Name + PackageName */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3 className="text-xs font-bold truncate">{app.projectedName}</h3>
          <span
            className="text-[9px] px-1.5 py-0.2 rounded font-medium"
            style={{
              backgroundColor: 'var(--color-accent-subtle)',
              color: 'var(--color-accent)',
            }}
          >
            {activityTypeLabel(app.activityType)}
          </span>
        </div>

        {app.projectedName !== app.systemLabel && (
          <p
            className="text-[10px] truncate"
            style={{ color: 'var(--color-text-muted)' }}
          >
            {t.subPages.application.catalogue.modal.appProfileCustomization.original} {app.systemLabel}
          </p>
        )}

        <p
          className="text-[10px] truncate font-mono"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {app.packageName}
        </p>
      </div>

      {/* Right Actions: Cog + Switch (Hidden in Batch Mode) */}
      {!isBatchMode && (
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onCustomize(app)}
            className="p-1.5 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
            style={{
              backgroundColor: 'var(--color-bg-elevated)',
              borderColor: 'var(--color-border)',
              color: 'var(--color-text-muted)',
            }}
            title={`${t.subPages.application.catalogue.modal.appProfileCustomization.title} ${app.systemLabel}`}
            aria-label={t.subPages.application.catalogue.modal.appProfileCustomization.title}
          >
            <Sliders className="w-4 h-4" />
          </button>

          <Switch
            checked={app.enabled}
            onChange={() => onToggleEnabled(app.packageName)}
            aria-label={`Toggle ${app.systemLabel}`}
          />
        </div>
      )}
    </div>
  )
}