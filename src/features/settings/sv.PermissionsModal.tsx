import React from 'react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { useTranslation } from '../../i18n/useTranslation'
import type { PermissionState } from '../../types'

interface PermissionsModalProps {
  open: boolean
  permissions: PermissionState
  onClose: () => void
  onGrant: (key: keyof PermissionState) => void
}

export const PermissionsModal: React.FC<PermissionsModalProps> = ({
  open,
  permissions,
  onClose,
  onGrant,
}) => {
  const { t } = useTranslation()

  const rows = [
    {
      key: 'notificationListener' as const,
      title: t.onboarding.surface.permissionsSection.notificationAccess.title,
      desc: t.modals.settings.checkPermissions.notificationAccessDesc,
    },
    {
      key: 'usageStats' as const,
      title: t.onboarding.surface.permissionsSection.usageAccess.title,
      desc: t.modals.settings.checkPermissions.usageAccessDesc,
    },
    {
      key: 'batteryOptimizationsIgnored' as const,
      title: t.onboarding.surface.permissionsSection.batteryOptimization.title,
      desc: t.modals.settings.checkPermissions.batteryDesc,
    },
    {
      key: 'postNotifications' as const,
      title: t.onboarding.surface.permissionsSection.foregroundNotification.title,
      desc: t.modals.settings.checkPermissions.foregroundDesc,
    },
  ]

  return (
    <Modal
      isOpen={open}
      onClose={onClose}
      title={t.pages.settings.appPreferences.checkPermissions.title}
    >
      <div className="space-y-3">
        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
          {t.modals.settings.checkPermissions.desc}
        </p>

        <div className="space-y-2">
          {rows.map(row => {
            const granted = permissions[row.key]
            return (
              <div
                key={row.key}
                className="p-3 rounded-xl border flex items-center justify-between"
                style={{
                  backgroundColor: 'var(--color-bg-elevated)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="min-w-0 pr-2">
                  <h5 className="text-xs font-semibold">{row.title}</h5>
                  <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    {row.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onGrant(row.key)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: granted
                      ? 'rgba(16, 185, 129, 0.15)'
                      : 'var(--color-accent-subtle)',
                    color: granted ? '#10b981' : 'var(--color-accent)',
                  }}
                >
                  {granted ? t.tags.granted : t.buttons.grant}
                </button>
              </div>
            )
          })}
        </div>

        <div className="pt-2">
          <Button variant="primary" className="w-full" onClick={onClose}>
            {t.buttons.understood}
          </Button>
        </div>
      </div>
    </Modal>
  )
}