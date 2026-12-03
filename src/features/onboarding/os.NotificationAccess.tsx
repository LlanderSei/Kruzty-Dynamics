import React from 'react'
import { Bell } from 'lucide-react'
import { PermissionRow } from './os.PermissionRow'
import { useTranslation } from '../../i18n/useTranslation'

interface NotificationAccessProps {
  granted: boolean
  onGrant: () => void
}

export const NotificationAccess: React.FC<NotificationAccessProps> = ({ granted, onGrant }) => {
  const { t } = useTranslation()

  return (
    <PermissionRow
      icon={<Bell className="w-5 h-5" />}
      title={t.onboarding.surface.permissionsSection.notificationAccess.title}
      desc={t.onboarding.surface.permissionsSection.notificationAccess.desc}
      granted={granted}
      onGrant={onGrant}
      crucial
      accentIcon
      highlightBorder
    />
  )
}