import React from 'react'
import { BatteryCharging } from 'lucide-react'
import { PermissionRow } from './os.PermissionRow'
import { useTranslation } from '../../i18n/useTranslation'

interface BatteryOptimizationProps {
  granted: boolean
  onGrant: () => void
}

export const BatteryOptimization: React.FC<BatteryOptimizationProps> = ({ granted, onGrant }) => {
  const { t } = useTranslation()

  return (
    <PermissionRow
      icon={<BatteryCharging className="w-5 h-5" />}
      title={t.onboarding.surface.permissionsSection.batteryOptimization.title}
      desc={t.onboarding.surface.permissionsSection.batteryOptimization.desc}
      granted={granted}
      onGrant={onGrant}
    />
  )
}