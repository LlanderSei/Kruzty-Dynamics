import React from 'react'
import { Activity } from 'lucide-react'
import { PermissionRow } from './os.PermissionRow'
import { useTranslation } from '../../i18n/useTranslation'

interface UsageStatsAccessProps {
  granted: boolean
  onGrant: () => void
}

export const UsageStatsAccess: React.FC<UsageStatsAccessProps> = ({ granted, onGrant }) => {
  const { t } = useTranslation()

  return (
    <PermissionRow
      icon={<Activity className="w-5 h-5" />}
      title={t.onboarding.surface.permissionsSection.usageAccess.title}
      desc={t.onboarding.surface.permissionsSection.usageAccess.desc}
      granted={granted}
      onGrant={onGrant}
      crucial
    />
  )
}