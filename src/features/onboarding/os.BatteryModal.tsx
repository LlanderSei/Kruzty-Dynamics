import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'

interface BatteryModalProps {
  open: boolean
  onClose: () => void
  onExempt: () => void
}

export const BatteryModal: React.FC<BatteryModalProps> = ({ open, onClose, onExempt }) => {
  const { t } = useTranslation()

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.onboarding.surface.permissionsSection.batteryOptimization.title}
      subtitle={t.onboarding.surface.permissionsSection.batteryOptimization.modal.subtitle}
      footer={
        <Button
          variant="primary"
          size="sm"
          onClick={onExempt}
        >
          {t.onboarding.surface.permissionsSection.batteryOptimization.modal.requestExemption}
        </Button>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
        <p>
          {t.onboarding.surface.permissionsSection.batteryOptimization.modal.desc}
        </p>
      </div>
    </Modal>
  )
}