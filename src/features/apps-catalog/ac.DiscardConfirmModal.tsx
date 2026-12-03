import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface DiscardConfirmModalProps {
  open: boolean
  onClose: () => void
  onDiscard: () => void
}

export const DiscardConfirmModal: React.FC<DiscardConfirmModalProps> = ({
  open,
  onClose,
  onDiscard,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.subPages.application.catalogue.modal.bulkConfigure.discard.title}
      subtitle={t.subPages.application.catalogue.modal.bulkConfigure.discard.subtitle}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose}>
            {t.buttons.keepEditing}
          </Button>
          <Button size="sm" variant="danger" onClick={onDiscard}>
            {t.buttons.discardChanges}
          </Button>
        </div>
      }
    >
      <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {t.subPages.application.catalogue.modal.bulkConfigure.discard.desc}
      </p>
    </Modal>
  )
}