import React, { useEffect, useState } from 'react'
import { usePermissions } from '../permissions/usePermissions'
import { collectPresenceConfig } from './serviceConfig'
import { useTranslation } from '../../i18n/useTranslation'
import { MasterServiceCard } from './sd.MasterServiceCard'
import { AppPresenceCard } from './sd.AppPresenceCard'
import { MediaPresenceCard } from './sd.MediaPresenceCard'
import { PresencePreview, type PresenceStatus } from './sd.PresencePreview'
import { PermissionsModal, type MissingPermission } from './sd.PermissionsModal'

const SERVICE_STATE_STORAGE_KEY = 'kd_presence_service_enabled'

interface ServiceDashboardProps {
  presenceAccountIds?: string[]
  onNavigateToCatalogue?: () => void
  onNavigateToAppStatusFields?: () => void
  onNavigateToAppPresenceConfig?: () => void
  onNavigateToMediaStatusFields?: () => void
  onNavigateToMediaPresenceConfig?: () => void
  status?: PresenceStatus | null
}

export const ServiceDashboard: React.FC<ServiceDashboardProps> = ({
  presenceAccountIds,
  onNavigateToCatalogue,
  onNavigateToAppStatusFields,
  onNavigateToAppPresenceConfig,
  onNavigateToMediaStatusFields,
  onNavigateToMediaPresenceConfig,
  status,
}) => {
  const { t } = useTranslation()
  const { permissions, requestPermission } = usePermissions()
  const [showPermissionsModal, setShowPermissionsModal] = useState(false)
  const [isServiceEnabled, setIsServiceEnabled] = useState(() => {
    try {
      return localStorage.getItem(SERVICE_STATE_STORAGE_KEY) === 'true'
    } catch {
      return false
    }
  })

  useEffect(() => {
    const bridge = (window as Window & { AndroidNativeBridge?: { isPresenceServiceRunning?: () => boolean } }).AndroidNativeBridge
    if (bridge?.isPresenceServiceRunning) setIsServiceEnabled(bridge.isPresenceServiceRunning())
  }, [])

  useEffect(() => {
    const onStarted = () => setIsServiceEnabled(true)
    const onStopped = () => setIsServiceEnabled(false)
    window.addEventListener('dynamicsServiceStarted', onStarted)
    window.addEventListener('dynamicsServiceStopped', onStopped)
    return () => {
      window.removeEventListener('dynamicsServiceStarted', onStarted)
      window.removeEventListener('dynamicsServiceStopped', onStopped)
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(SERVICE_STATE_STORAGE_KEY, String(isServiceEnabled))
    } catch {
      // Keep the service toggle usable for this session if storage is unavailable.
    }
  }, [isServiceEnabled])

  useEffect(() => {
    const hasRequiredPermissions =
      permissions.usageStats && permissions.notificationListener && permissions.postNotifications
    if (isServiceEnabled && !hasRequiredPermissions) {
      const bridge = (window as Window & { AndroidNativeBridge?: { stopPresenceService?: () => void } }).AndroidNativeBridge
      bridge?.stopPresenceService?.()
      setIsServiceEnabled(false)
      setShowPermissionsModal(true)
    }
  }, [isServiceEnabled, permissions])

  const handleToggleService = (nextState: boolean) => {
    if (nextState && !(permissions.usageStats && permissions.notificationListener && permissions.postNotifications)) {
      setShowPermissionsModal(true)
      return
    }
    const bridge = (window as Window & { AndroidNativeBridge?: { startPresenceService?: (config: string) => void; stopPresenceService?: () => void } }).AndroidNativeBridge
    try {
      if (nextState) {
        bridge?.startPresenceService?.(collectPresenceConfig(presenceAccountIds))
      } else {
        bridge?.stopPresenceService?.()
      }
      setIsServiceEnabled(nextState)
    } catch {
      window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: t.pages.service.body.service.startError } }))
    }
  }

  const permissionDefs: MissingPermission[] = [
    {
      key: 'usageStats',
      label: t.onboarding.surface.permissionsSection.usageAccess.title,
      description: t.pages.service.body.service.guard.modal.usageAccess.desc,
    },
    {
      key: 'notificationListener',
      label: t.onboarding.surface.permissionsSection.notificationAccess.title,
      description: t.pages.service.body.service.guard.modal.notificationAccess.desc,
    },
    {
      key: 'postNotifications',
      label: t.pages.service.body.service.guard.modal.foregroundService.title,
      description: t.pages.service.body.service.guard.modal.foregroundService.desc,
    },
  ]
  const missingPermissions = permissionDefs.filter(permission => !permissions[permission.key])

  return (
    <div className="space-y-4 pb-4 select-none">
      {/* ======================================================== */}
      {/* UPPER SECTION: Master Service Card + Presence Hub Cards */}
      {/* ======================================================== */}

      {/* 1. Master Service Card */}
      <MasterServiceCard enabled={isServiceEnabled} onToggle={handleToggleService} />

      {/* 2. Presence Hub Cards (2 columns / cards) */}
      <div className="space-y-2.5">
        <AppPresenceCard
          onNavigateToCatalogue={onNavigateToCatalogue}
          onNavigateToAppStatusFields={onNavigateToAppStatusFields}
          onNavigateToAppPresenceConfig={onNavigateToAppPresenceConfig}
        />
        <MediaPresenceCard
          onNavigateToMediaStatusFields={onNavigateToMediaStatusFields}
          onNavigateToMediaPresenceConfig={onNavigateToMediaPresenceConfig}
        />
      </div>

      {/* Live detected presence preview */}
      <PresencePreview enabled={isServiceEnabled} status={status} />

      <PermissionsModal
        open={showPermissionsModal}
        onClose={() => setShowPermissionsModal(false)}
        missingPermissions={missingPermissions}
        onGrant={requestPermission}
      />
    </div>
  )
}