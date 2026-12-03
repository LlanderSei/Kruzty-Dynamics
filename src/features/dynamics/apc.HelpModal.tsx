import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface HelpModalProps {
  kind: 'policy' | 'timestamp' | null
  onClose: () => void
}

export const HelpModal: React.FC<HelpModalProps> = ({ kind, onClose }) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={Boolean(kind)}
      onClose={onClose}
      title={kind === 'policy'
        ? t.subPages.application.presenceConfig.outsidePolicies.modal.title
        : t.subPages.application.presenceConfig.timestampStrategy.modal.title}
      subtitle={t.subPages.application.presenceConfig.configurationDetails}
      footer={
        <Button size="sm" variant="primary" onClick={onClose}>
          {t.buttons.understood}
        </Button>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {kind === 'policy' ? (
          <>
            <p>
              <strong>{t.choices.outsidePolicies.freeze}:</strong> {t.subPages.application.presenceConfig.outsidePolicies.modal.details.freeze}
            </p>
            <p>
              <strong>{t.choices.outsidePolicies.customFallback}:</strong> {t.subPages.application.presenceConfig.outsidePolicies.modal.details.custom}
            </p>
            <p>
              <strong>{t.choices.outsidePolicies.drop}:</strong> {t.subPages.application.presenceConfig.outsidePolicies.modal.details.drop}
            </p>
          </>
        ) : (
          <>
            <p>
              <strong>{t.choices.timestampStrategy.persistent}:</strong> {t.subPages.application.presenceConfig.timestampStrategy.modal.details.persistent}
            </p>
            <p>
              <strong>{t.choices.timestampStrategy.resetOnLaunch}:</strong> {t.subPages.application.presenceConfig.timestampStrategy.modal.details.reset}
            </p>
            <p>
              <strong>{t.choices.timestampStrategy.customFixedTime}:</strong> {t.subPages.application.presenceConfig.timestampStrategy.modal.details.fixed}
            </p>
          </>
        )}
      </div>
    </Modal>
  )
}