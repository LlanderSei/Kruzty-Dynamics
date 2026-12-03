import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface HelpModalsProps {
  kind: 'priority' | 'paused' | 'type' | null
  onClose: () => void
}

export const HelpModals: React.FC<HelpModalsProps> = ({ kind, onClose }) => {
  const { t } = useTranslation()

  const title = kind === 'priority'
    ? t.subPages.media.presenceConfig.mediaPriority.modal.title
    : kind === 'paused'
      ? t.subPages.media.presenceConfig.pausedResolution.title
      : t.subPages.media.presenceConfig.typeResolution.modal.title

  const subtitle = kind === 'priority'
    ? t.subPages.media.presenceConfig.mediaPriority.modal.desc
    : kind === 'paused'
      ? t.subPages.media.presenceConfig.pausedResolution.modal.desc
      : t.subPages.media.presenceConfig.typeResolution.desc

  return (
    <Modal
      isOpen={kind !== null}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      footer={
        <Button size="sm" variant="primary" onClick={onClose}>
          {t.buttons.understood}
        </Button>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {kind === 'priority' && (
          <>
            <p>
              <strong>{t.choices.mediaPriority.priorityPlaying}:</strong> {t.subPages.media.presenceConfig.mediaPriority.modal.details.priorityPlaying}
            </p>
            <p>
              <strong>{t.choices.mediaPriority.switchesBetween}:</strong> {t.subPages.media.presenceConfig.mediaPriority.modal.details.switchesBetween}
            </p>
          </>
        )}
        {kind === 'paused' && (
          <>
            <p>
              <strong>{t.choices.pausedResolution.showPaused}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.showPaused}
            </p>
            <p>
              <strong>{t.choices.pausedResolution.fallbackApp}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.fallback}
            </p>
            <p>
              <strong>{t.choices.pausedResolution.hidePaused}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.hidePaused}
            </p>
          </>
        )}
        {kind === 'type' && (
          <>
            <p>
              <strong>{t.choices.typeResolution.autoAdaptive}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.autoAdaptive}
            </p>
            <p>
              <strong>{t.choices.typeResolution.profileOverride}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.profileOverride}
            </p>
            <p>
              <strong>{t.choices.typeResolution.perApp}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.perApp}
            </p>
          </>
        )}
      </div>
    </Modal>
  )
}