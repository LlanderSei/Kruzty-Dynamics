import React from 'react'
import { RotateCcw } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'
import type { AppProfile } from '../../types'

export interface StagedChangeEntry {
  app: AppProfile
  changes: Array<{ label: string; oldValue: string; newValue: string }>
}

interface StagedChangesModalProps {
  open: boolean
  entries: StagedChangeEntry[]
  hasStagedChanges: boolean
  appIcons: Record<string, string>
  onClose: () => void
  onUnstage: (packageName: string) => void
  onUnstageAll: () => void
}

export const StagedChangesModal: React.FC<StagedChangesModalProps> = ({
  open,
  entries,
  hasStagedChanges,
  appIcons,
  onClose,
  onUnstage,
  onUnstageAll,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.subPages.application.catalogue.stagedChanges.title}
      subtitle={t.subPages.application.catalogue.stagedChanges.subtitle.replace('{n}', String(entries.length))}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose}>
            {t.buttons.close}
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={!hasStagedChanges}
            onClick={onUnstageAll}
          >
            {t.subPages.application.catalogue.stagedChanges.unstageAll}
          </Button>
        </div>
      }
    >
      {entries.length === 0 ? (
        <p className="py-4 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.subPages.application.catalogue.stagedChanges.empty}
        </p>
      ) : (
        <div className="space-y-2">
          {entries.map(({ app, changes }) => (
            <div
              key={app.packageName}
              className="p-3 rounded-2xl border flex items-start gap-3"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                borderColor: 'var(--color-border)',
              }}
            >
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                {app.iconOverride || appIcons[app.packageName] ? (
                  <img
                    src={app.iconOverride || appIcons[app.packageName]}
                    alt={`${app.systemLabel} icon`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
                    {app.systemLabel.trim().charAt(0).toUpperCase() || '?'}
                  </span>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-xs font-bold truncate">{app.projectedName}</h3>
                {changes.map(change => (
                  <p key={change.label} className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {change.label}: {change.oldValue} → <span style={{ color: '#22c55e' }}>{change.newValue}</span>
                  </p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onUnstage(app.packageName)}
                className="p-1.5 shrink-0 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text-muted)',
                }}
                title={t.subPages.application.catalogue.stagedChanges.unstage}
                aria-label={t.subPages.application.catalogue.stagedChanges.unstage}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}