import React from 'react'
import { ExternalLink, ShieldAlert } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface NotificationAccessModalProps {
  open: boolean
  onClose: () => void
  onOpenSettings: () => void
}

export const NotificationAccessModal: React.FC<NotificationAccessModalProps> = ({
  open,
  onClose,
  onOpenSettings,
}) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.onboarding.surface.permissionsSection.notificationAccess.title}
      subtitle={t.onboarding.surface.permissionsSection.notificationAccess.modal.subtitle}
      footer={
        <Button
          variant="primary"
          size="sm"
          icon={<ExternalLink className="w-3.5 h-3.5" />}
          onClick={onOpenSettings}
        >
          {t.onboarding.surface.permissionsSection.notificationAccess.modal.openAndroidSettings}
        </Button>
      }
    >
      <div className="space-y-3">
        <div
          className="p-3 rounded-xl border flex items-start gap-2.5 text-xs"
          style={{
            backgroundColor: 'var(--color-accent-subtle)',
            borderColor: 'var(--color-accent-border)',
            color: 'var(--color-text-base)',
          }}
        >
          <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--color-accent)' }} />
          <div>
            <p className="font-semibold">{t.onboarding.surface.permissionsSection.notificationAccess.modal.oemNotice.title}</p>
            <p className="mt-0.5 opacity-90 leading-normal">
              {t.onboarding.surface.permissionsSection.notificationAccess.modal.oemNotice.desc}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 text-xs">
          <div
            className="p-3 rounded-xl border space-y-1.5"
            style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center gap-1.5 font-semibold text-amber-400">
              <span>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodA.title}</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 pl-1" style={{ color: 'var(--color-text-muted)' }}>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodA.step1}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodA.step2}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodA.step3}</li>
            </ol>
          </div>

          <div
            className="p-3 rounded-xl border space-y-1.5"
            style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
          >
            <div className="flex items-center gap-1.5 font-semibold text-amber-400">
              <span>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.title}</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 pl-1" style={{ color: 'var(--color-text-muted)' }}>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.step1}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.step2}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.step3}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.step4}</li>
              <li>{t.onboarding.surface.permissionsSection.notificationAccess.modal.methodB.step5}</li>
            </ol>
          </div>
        </div>

        <p className="text-[11px] leading-relaxed pt-1" style={{ color: 'var(--color-text-muted)' }}>
          {t.onboarding.surface.permissionsSection.notificationAccess.modal.desc}
        </p>
      </div>
    </Modal>
  )
}