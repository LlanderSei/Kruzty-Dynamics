import React from 'react'
import { RotateCcw } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'

interface ImgbbModalProps {
  open: boolean
  tempKey: string
  hasCustomKey: boolean
  onClose: () => void
  onTempKeyChange: (value: string) => void
  onReset: () => void
  onSave: (event: React.FormEvent) => void
}

export const ImgbbModal: React.FC<ImgbbModalProps> = ({
  open,
  tempKey,
  hasCustomKey,
  onClose,
  onTempKeyChange,
  onReset,
  onSave,
}) => {
  const { t } = useTranslation()
  const openExternal = (url: string) => openExternalUrl(url)

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.imgBbKey.title}
    >
      <form onSubmit={onSave} className="space-y-4">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.modals.settings.imgBb.help}{' '}
          <button
            type="button"
            onClick={() => openExternal('https://api.imgbb.com')}
            className="underline cursor-pointer font-medium"
            style={{ color: 'var(--color-accent)' }}
          >
            api.imgbb.com
          </button>{' '}
          {t.modals.settings.imgBb.getApiKey}
        </p>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold">{t.pages.settings.appPreferences.imgBbKey.title}</label>
            {hasCustomKey && (
              <button
                type="button"
                onClick={onReset}
                className="text-[11px] flex items-center gap-1 text-red-500 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t.subPages.buttons.reset}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={tempKey}
              onChange={e => onTempKeyChange(e.target.value)}
              placeholder={
                hasCustomKey
                  ? `${'•'.repeat(12)} (${t.modals.settings.imgBb.customKeySet})`
                  : t.modals.settings.imgBb.usingDefaultKey
              }
              className="w-full px-3 py-2 text-xs rounded-xl border focus:outline-none transition-colors"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-base)',
              }}
            />
            {hasCustomKey && (
              <button
                type="button"
                onClick={onReset}
                title={t.subPages.buttons.reset}
                className="p-2 rounded-xl border shrink-0 text-zinc-400 hover:text-white"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
            {t.modals.settings.imgBb.apiPrivacy}
          </p>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            {t.buttons.cancel}
          </Button>
          <Button type="submit" variant="primary">
            {t.buttons.save.key}
          </Button>
        </div>
      </form>
    </Modal>
  )
}