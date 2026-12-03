import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'
import type { DiscordAccount } from '../../types'

interface DeleteModalProps {
  account: DiscordAccount | null
  onClose: () => void
  onConfirm: () => void
}

export const DeleteModal: React.FC<DeleteModalProps> = ({ account, onClose, onConfirm }) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={Boolean(account)}
      onClose={onClose}
      title={t.pages.accounts.body.hasAccount.modal.logout.title}
    >
      <div className="space-y-4">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.pages.accounts.body.hasAccount.modal.logout.removePrefix}{' '}
          <strong style={{ color: 'var(--color-text-base)' }}>
            @{account?.username}
          </strong>
          {t.pages.accounts.body.hasAccount.modal.logout.removeSuffix}
        </p>

        <div className="flex items-center justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            {t.buttons.cancel}
          </Button>
          <Button variant="danger" onClick={onConfirm}>
            {t.pages.accounts.body.hasAccount.modal.logout.confirmLogout}
          </Button>
        </div>
      </div>
    </Modal>
  )
}