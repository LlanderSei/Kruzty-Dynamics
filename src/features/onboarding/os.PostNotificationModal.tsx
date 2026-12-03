import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface PostNotificationModalProps {
  open: boolean
  onClose: () => void
  onAllow: () => void
}

export const PostNotificationModal: React.FC<PostNotificationModalProps> = ({ open, onClose, onAllow }) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.onboarding.surface.permissionsSection.foregroundNotification.modal.title}
      subtitle={t.onboarding.surface.permissionsSection.foregroundNotification.modal.subtitle}
      footer={
        <Button
          variant="primary"
          size="sm"
          onClick={onAllow}
        >
          {t.onboarding.surface.permissionsSection.foregroundNotification.modal.allowNotification}
        </Button>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        <p>
          {t.onboarding.surface.permissionsSection.foregroundNotification.modal.desc}
        </p>
      </div>
    </Modal>
  )
}