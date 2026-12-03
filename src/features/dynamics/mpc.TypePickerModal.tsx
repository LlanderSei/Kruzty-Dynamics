import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface TypePickerModalProps {
  kind: 'override' | 'cycling' | null
  selected: string[]
  other: string[]
  installedApps: Array<{ packageName: string; systemLabel: string; iconBase64?: string }>
  onClose: () => void
  onToggle: (packageName: string) => void
}

export const TypePickerModal: React.FC<TypePickerModalProps> = ({
  kind,
  selected,
  other,
  installedApps,
  onClose,
  onToggle,
}) => {
  const { t } = useTranslation()

  const appIcon = (app: { iconBase64?: string }): string | null =>
    app.iconBase64 ? `data:image/png;base64,${app.iconBase64}` : null

  const renderIcon = (app: { systemLabel: string; iconBase64?: string }) => {
    const icon = appIcon(app)
    return (
      <span
        className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border"
        style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
      >
        {icon ? (
          <img src={icon} alt={`${app.systemLabel} icon`} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
            {app.systemLabel.trim().charAt(0).toUpperCase() || '?'}
          </span>
        )}
      </span>
    )
  }

  return (
    <Modal
      isOpen={kind !== null}
      onClose={onClose}
      title={kind === 'cycling'
        ? t.choices.typeResolution.cycling
        : t.choices.typeResolution.profileOverride}
      footer={
        <Button size="sm" variant="outline" onClick={onClose}>
          {t.buttons.close}
        </Button>
      }
    >
      <div className="space-y-3">
        <p className="text-[11px] leading-snug" style={{ color: 'var(--color-text-muted)' }}>
          {kind === 'cycling'
            ? t.subPages.media.presenceConfig.typeResolution.modal.details.cycling
            : t.subPages.media.presenceConfig.typeResolution.modal.details.profileOverride}
        </p>

        {/* Upper section: selected applications */}
        {selected.length === 0 ? (
          <p className="py-3 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.media.presenceConfig.typePicker.empty}
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {installedApps
              .filter(app => selected.includes(app.packageName))
              .map(app => (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => onToggle(app.packageName)}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95"
                  title={app.systemLabel}
                >
                  {renderIcon(app)}
                  <span className="w-full truncate text-center text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {app.systemLabel}
                  </span>
                </button>
              ))}
          </div>
        )}

        <div className="border-t" style={{ borderColor: 'var(--color-border)' }} />

        {/* Lower section: available applications */}
        <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.media.presenceConfig.typePicker.available}
        </p>
        {installedApps.length === 0 ? (
          <p className="py-3 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.application.catalogue.androidOnly}
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-2">
            {installedApps.map(app => {
              const inThis = selected.includes(app.packageName)
              const inOther = other.includes(app.packageName)
              return (
                <button
                  key={app.packageName}
                  type="button"
                  onClick={() => onToggle(app.packageName)}
                  className="flex flex-col items-center gap-1 cursor-pointer active:scale-95"
                  style={{ opacity: inThis ? 0.4 : inOther ? 0.5 : 1 }}
                  title={app.systemLabel}
                >
                  {renderIcon(app)}
                  <span className="w-full truncate text-center text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {app.systemLabel}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </Modal>
  )
}