import React from 'react'
import { ExternalLink } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface UsageStatsModalProps {
  open: boolean
  onClose: () => void
  onOpen: () => void
}

export const UsageStatsModal: React.FC<UsageStatsModalProps> = ({ open, onClose, onOpen }) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.onboarding.surface.permissionsSection.usageAccess.title}
      subtitle={t.onboarding.surface.permissionsSection.usageAccess.modal.subtitle}
      footer={
        <Button
          variant="primary"
          size="sm"
          icon={<ExternalLink className="w-3.5 h-3.5" />}
          onClick={onOpen}
        >
          {t.onboarding.surface.permissionsSection.usageAccess.modal.openUsageAccess}
        </Button>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        <p>
          {t.onboarding.surface.permissionsSection.usageAccess.modal.desc}
        </p>
        <ol className="space-y-1.5 list-decimal list-inside">
          <li>{t.onboarding.surface.permissionsSection.usageAccess.modal.step1}</li>
          <li>{t.onboarding.surface.permissionsSection.usageAccess.modal.step2}</li>
          <li>{t.onboarding.surface.permissionsSection.usageAccess.modal.step3}</li>
        </ol>
      </div>
    </Modal>
  )
}