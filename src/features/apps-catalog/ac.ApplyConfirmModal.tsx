import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface ApplyConfirmModalProps {
  open: boolean
  count: number
  onClose: () => void
  onConfirm: () => void
}

export const ApplyConfirmModal: React.FC<ApplyConfirmModalProps> = ({
  open,
  count,
  onClose,
  onConfirm,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.subPages.application.catalogue.modal.bulkConfigure.apply.title}
      subtitle={t.subPages.application.catalogue.modal.bulkConfigure.apply.subtitle}
      footer={
        <div className="flex items-center gap-2 justify-end w-full">
          <Button size="sm" variant="outline" onClick={onClose}>
            {t.buttons.cancel}
          </Button>
          <Button size="sm" variant="primary" onClick={onConfirm}>
            {t.buttons.confirm}
          </Button>
        </div>
      }
    >
      <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        {t.subPages.application.catalogue.modal.bulkConfigure.apply.desc} <strong>{count}</strong> {t.subPages.application.catalogue.modal.bulkConfigure.apply.selectedApps}
      </p>
    </Modal>
  )
}