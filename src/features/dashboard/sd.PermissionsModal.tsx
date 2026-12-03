import React from 'react'
import { ShieldCheck } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

export interface MissingPermission {
  key: 'usageStats' | 'notificationListener' | 'postNotifications'
  label: string
  description: string
}

interface PermissionsModalProps {
  open: boolean
  onClose: () => void
  missingPermissions: MissingPermission[]
  onGrant: (key: MissingPermission['key']) => void
}

export const PermissionsModal: React.FC<PermissionsModalProps> = ({
  open,
  onClose,
  missingPermissions,
  onGrant,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.service.body.service.guard.modal.title}
      subtitle={t.pages.service.body.service.guard.modal.subtitle}
      footer={
        <Button size="sm" variant="outline" onClick={onClose}>
          {t.buttons.done}
        </Button>
      }
    >
      <div className="space-y-3">
        {missingPermissions.length === 0 ? (
          <div
            className="flex items-center gap-2 rounded-xl border p-3 text-xs text-emerald-400"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" />
            {t.pages.service.body.service.guard.modal.allGranted}
          </div>
        ) : (
          missingPermissions.map(permission => (
            <div
              key={permission.key}
              className="flex items-center justify-between gap-3 rounded-xl border p-3"
              style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold">{permission.label}</p>
                <p className="mt-1 text-[10px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                  {permission.description}
                </p>
              </div>
              <Button size="sm" onClick={() => onGrant(permission.key)}>
                {t.buttons.grant}
              </Button>
            </div>
          ))
        )}
        <p className="text-[10px] leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          {t.pages.service.body.service.guard.modal.returnHint}
        </p>
      </div>
    </Modal>
  )
}