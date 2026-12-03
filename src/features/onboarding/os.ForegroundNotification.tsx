import React from 'react'
import { Bell } from 'lucide-react'
import { PermissionRow } from './os.PermissionRow'
import { useTranslation } from '../../i18n/useTranslation'

interface ForegroundNotificationProps {
  granted: boolean
  onGrant: () => void
}

export const ForegroundNotification: React.FC<ForegroundNotificationProps> = ({ granted, onGrant }) => {
  const { t } = useTranslation()

  return (
    <PermissionRow
      icon={<Bell className="w-5 h-5" />}
      title={t.onboarding.surface.permissionsSection.foregroundNotification.title}
      desc={t.onboarding.surface.permissionsSection.foregroundNotification.desc}
      granted={granted}
      onGrant={onGrant}
    />
  )
}