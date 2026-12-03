import React from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface ClearCacheModalProps {
  open: boolean
  cachedCount: number
  customCount: number
  successMessage: string | null
  onClose: () => void
  onClear: (includeCustomIcons: boolean) => void
}

export const ClearCacheModal: React.FC<ClearCacheModalProps> = ({
  open,
  cachedCount,
  customCount,
  successMessage,
  onClose,
  onClear,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.deleteCachedUrls.title}
    >
      <div className="space-y-4">
        <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          {t.modals.settings.deleteCachedUrls.cacheWarning.replace('{total}', String(cachedCount)).replace('{custom}', String(customCount))}
        </p>

        <div
          className="p-3 rounded-xl border flex items-center justify-between text-xs font-medium"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
          }}
        >
          <span>{t.modals.settings.deleteCachedUrls.linkedImageUrls}:</span>
          <span className="font-mono">{cachedCount} URLs</span>
        </div>

        {successMessage ? (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 text-xs flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMessage}</span>
          </div>
        ) : (
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
            <Button variant="ghost" onClick={onClose}>
              {t.buttons.cancel}
            </Button>
            <Button variant="outline" onClick={() => onClear(false)}>
              {t.modals.settings.deleteCachedUrls.buttons.clearCacheKeep}
            </Button>
            <Button variant="danger" onClick={() => onClear(true)}>
              {t.modals.settings.deleteCachedUrls.buttons.clearCacheAll}
            </Button>
          </div>
        )}
      </div>
    </Modal>
  )
}