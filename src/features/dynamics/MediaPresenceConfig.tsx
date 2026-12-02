import React, { useState, useEffect } from 'react'
import { ArrowLeft, ChevronRight, HelpCircle } from 'lucide-react'
import { Modal } from '../../components/Modal'
import { Button } from '../../components/Button'
import { Select } from '../../components/Select'
import { Switch } from '../../components/Switch'
import { useBackHandler } from '../navigation/useBackHandler'
import type {
  PriorityMode,
  MediaDetectionScope,
  MediaActivityTypeMode,
  PausedMediaResolution,
  ShortStatusDisplay,
} from '../../types'
import { notifyServiceConfigChanged } from '../dashboard/serviceConfig'
import { useTranslation } from '../../i18n/useTranslation'

interface MediaPresenceConfigProps {
  onBack: () => void
  onNavigateToStatusFields: () => void
}

const MEDIA_CONFIG_STORAGE_KEY = 'kd_media_presence_config'
const INSTALLED_APPS_CACHE_KEY = 'kd_installed_apps_cache'

interface InstalledApp {
  packageName: string
  systemLabel: string
  iconBase64?: string
}

function loadInstalledApps(): InstalledApp[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(INSTALLED_APPS_CACHE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed as InstalledApp[] : []
  } catch {
    return []
  }
}

export const MediaPresenceConfig: React.FC<MediaPresenceConfigProps> = ({
  onBack,
  onNavigateToStatusFields,
}) => {
  const { t } = useTranslation()
  const [priorityMode, setPriorityMode] = useState<PriorityMode>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) return JSON.parse(saved).priorityMode || 'priority-media'
    } catch {}
    return 'priority-media'
  })

  const [mediaScope, setMediaScope] = useState<MediaDetectionScope>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) return JSON.parse(saved).mediaScope || 'all'
    } catch {}
    return 'all'
  })

  const [activityTypeMode, setActivityTypeMode] = useState<MediaActivityTypeMode>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) return JSON.parse(saved).activityTypeMode || 'auto-adaptive'
    } catch {}
    return 'auto-adaptive'
  })

  const [shortStatus, setShortStatus] = useState<ShortStatusDisplay>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) {
        const val = JSON.parse(saved).shortStatus
        if (val === 'name' || val === 'state' || val === 'details') return val
      }
    } catch {}
    return 'details'
  })

  const [timeRemaining, setTimeRemaining] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) {
        const val = JSON.parse(saved).timeRemaining
        if (typeof val === 'boolean') return val
      }
    } catch {}
    return true
  })

  const [pausedResolution, setPausedResolution] = useState<PausedMediaResolution>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) return JSON.parse(saved).pausedResolution || 'show-paused'
    } catch {}
    return 'show-paused'
  })

  const [typeOverrideApps, setTypeOverrideApps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) {
        const val = JSON.parse(saved).typeOverrideApps
        if (Array.isArray(val)) return val.filter((id: unknown): id is string => typeof id === 'string')
      }
    } catch {}
    return []
  })
  const [typeCyclingApps, setTypeCyclingApps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MEDIA_CONFIG_STORAGE_KEY)
      if (saved) {
        const val = JSON.parse(saved).typeCyclingApps
        if (Array.isArray(val)) return val.filter((id: unknown): id is string => typeof id === 'string')
      }
    } catch {}
    return []
  })
  const [typePicker, setTypePicker] = useState<'override' | 'cycling' | null>(null)
  const [installedApps] = useState<InstalledApp[]>(loadInstalledApps)

  useEffect(() => {
    try {
      localStorage.setItem(
        MEDIA_CONFIG_STORAGE_KEY,
        JSON.stringify({
          priorityMode,
          mediaScope,
          activityTypeMode,
          timeRemaining,
          pausedResolution,
          typeOverrideApps,
          typeCyclingApps,
          shortStatus,
        })
      )
      notifyServiceConfigChanged()
    } catch {}
  }, [priorityMode, mediaScope, activityTypeMode, timeRemaining, pausedResolution, typeOverrideApps, typeCyclingApps, shortStatus])

  const pickerSelected = typePicker === 'cycling' ? typeCyclingApps : typeOverrideApps
  const pickerOther = typePicker === 'cycling' ? typeOverrideApps : typeCyclingApps
  const setPickerSelected = typePicker === 'cycling' ? setTypeCyclingApps : setTypeOverrideApps
  const setPickerOther = typePicker === 'cycling' ? setTypeOverrideApps : setTypeCyclingApps

  const togglePickerApp = (packageName: string) => {
    if (pickerSelected.includes(packageName)) {
      setPickerSelected(prev => prev.filter(id => id !== packageName))
    } else {
      if (pickerOther.includes(packageName)) {
        const app = installedApps.find(a => a.packageName === packageName)
        window.dispatchEvent(new CustomEvent('app-toast', {
          detail: {
            message: t.subPages.media.presenceConfig.typePicker.movedToast
              .replace('{app}', app?.systemLabel || packageName),
          },
        }))
      }
      setPickerSelected(prev => (prev.includes(packageName) ? prev : prev.concat(packageName)))
      setPickerOther(prev => prev.filter(id => id !== packageName))
    }
  }

  const appIcon = (app: InstalledApp): string | null =>
    app.iconBase64 ? `data:image/png;base64,${app.iconBase64}` : null

  const [helpModal, setHelpModal] = useState<'priority' | 'paused' | 'type' | null>(null)

  useBackHandler(typePicker ? () => setTypePicker(null) : onBack, true)

  return (
    <div
      className="h-screen w-screen flex flex-col justify-between overflow-hidden select-none"
      style={{
        backgroundColor: 'var(--color-bg-base)',
        color: 'var(--color-text-base)',
      }}
    >
      {/* Header */}
      <header
        className="shrink-0 px-4 pb-3 border-b z-20 backdrop-blur-md flex items-center gap-3"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
          paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          className="p-1.5 rounded-xl border transition-all cursor-pointer hover:border-[var(--color-accent)] active:scale-95"
          style={{
            backgroundColor: 'var(--color-bg-elevated)',
            borderColor: 'var(--color-border)',
            color: 'var(--color-text-base)',
          }}
          aria-label={t.subPages.buttons.back}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold truncate">{t.subPages.media.presenceConfig.title}</h1>
          <p className="text-[11px] truncate mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.media.presenceConfig.subtitle}
          </p>
        </div>
      </header>

      {/* Body: Scrollable Column */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain relative">
        <div className="max-w-xl w-full mx-auto p-4 space-y-3 pb-24">
          {/* Option 1: Media Priority */}
          <div
            className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.mediaPriority.title}</span>
                <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                  {t.subPages.media.presenceConfig.mediaPriority.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHelpModal('priority')}
                className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
                title={t.subPages.media.presenceConfig.mediaPriority.help}
                aria-label={t.subPages.media.presenceConfig.mediaPriority.help}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>

            <Select
              value={priorityMode}
              onChange={e => setPriorityMode(e.target.value as PriorityMode)}
              fullWidth={true}
            >
              <option value="priority-media">{t.choices.mediaPriority.priorityPlaying}</option>
              <option value="switches-between">{t.choices.mediaPriority.switchesBetween}</option>
            </Select>
          </div>

          {/* Option 2: Media Detection Scope */}
          <div
            className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div>
              <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.mediaScope.title}</span>
              <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                {t.subPages.media.presenceConfig.mediaScope.desc}
              </p>
            </div>

            <Select
              value={mediaScope}
              onChange={e => setMediaScope(e.target.value as MediaDetectionScope)}
              fullWidth={true}
            >
              <option value="all">{t.choices.mediaScope.allSessions}</option>
              <option value="enabled-only">{t.choices.mediaScope.enabledAppsOnly}</option>
            </Select>
          </div>

          {/* Option 3: Media Type Resolution */}
          <div
            className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.typeResolution.title}</span>
                <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                  {t.subPages.media.presenceConfig.typeResolution.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHelpModal('type')}
                className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
                title={t.subPages.media.presenceConfig.typeResolution.modal.title}
                aria-label={t.subPages.media.presenceConfig.typeResolution.modal.title}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>

            <Select
              value={activityTypeMode}
              onChange={e => setActivityTypeMode(e.target.value as MediaActivityTypeMode)}
              fullWidth={true}
            >
              <option value="auto-adaptive">{t.choices.typeResolution.autoAdaptive}</option>
              <option value="app-profile-override">{t.choices.typeResolution.profileOverride}</option>
              <option value="per-app">{t.choices.typeResolution.perApp}</option>
            </Select>

            {activityTypeMode === 'per-app' && (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => setTypePicker('override')}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="truncate">{t.choices.typeResolution.profileOverride}</span>
                    <span
                      className="text-[10px] px-1.5 py-0.2 rounded font-medium shrink-0"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
                    >
                      {typeOverrideApps.length}
                    </span>
                  </span>
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  onClick={() => setTypePicker('cycling')}
                >
                  <span className="flex w-full items-center justify-between gap-2">
                    <span className="truncate">{t.choices.typeResolution.cycling}</span>
                    <span
                      className="text-[10px] px-1.5 py-0.2 rounded font-medium shrink-0"
                      style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}
                    >
                      {typeCyclingApps.length}
                    </span>
                  </span>
                </Button>
              </div>
            )}
          </div>

          {/* Option 4: Short Status Line */}
          <div
            className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div>
              <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.shortStatus.title}</span>
              <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                {t.subPages.media.presenceConfig.shortStatus.desc}
              </p>
            </div>

            <Select
              value={shortStatus}
              onChange={e => setShortStatus(e.target.value as ShortStatusDisplay)}
              fullWidth={true}
            >
              <option value="details">{t.choices.shortStatus.details}</option>
              <option value="state">{t.choices.shortStatus.state}</option>
              <option value="name">{t.choices.shortStatus.name}</option>
            </Select>
          </div>

          {/* Option 5: Time Remaining */}
          <div
            className="p-3.5 rounded-2xl border flex items-center justify-between gap-4 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.timeRemaining.title}</span>
              <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                {timeRemaining
                  ? t.subPages.media.presenceConfig.timeRemaining.desc
                  : t.subPages.media.presenceConfig.timeRemaining.appTimestamp}
              </p>
            </div>

            <div className="shrink-0">
              <Switch
                checked={timeRemaining}
                onChange={setTimeRemaining}
                aria-label={t.subPages.media.presenceConfig.timeRemaining.title}
              />
            </div>
          </div>

          {/* Option 6: Paused Media Resolution */}
          <div
            className="p-3.5 rounded-2xl border space-y-2.5 transition-colors"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.pausedResolution.title}</span>
                <p className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--color-text-muted)' }}>
                  {t.subPages.media.presenceConfig.pausedResolution.desc}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setHelpModal('paused')}
                className="p-1.5 rounded-xl border hover:border-[var(--color-accent)] text-[var(--color-text-muted)] shrink-0 transition-colors"
                style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
                title={t.subPages.media.presenceConfig.pausedResolution.help}
                aria-label={t.subPages.media.presenceConfig.pausedResolution.help}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </button>
            </div>

            <Select
              value={pausedResolution}
              onChange={e => setPausedResolution(e.target.value as PausedMediaResolution)}
              fullWidth={true}
            >
              <option value="show-paused">{t.choices.pausedResolution.showPaused}</option>
              <option value="fallback-app">{t.choices.pausedResolution.fallbackApp}</option>
              <option value="hide-status">{t.choices.pausedResolution.hidePaused}</option>
            </Select>
          </div>

          {/* Link 7: Status Field Configuration */}
          <div
            onClick={onNavigateToStatusFields}
            className="p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all hover:border-[var(--color-accent)] active:scale-[0.99]"
            style={{
              backgroundColor: 'var(--color-bg-surface)',
              borderColor: 'var(--color-border)',
            }}
          >
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold block">{t.subPages.media.presenceConfig.statusFieldConfig.title}</span>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                {t.subPages.media.presenceConfig.statusFieldConfig.desc}
              </p>
            </div>
            <div className="p-1.5 rounded-xl border" style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}>
              <ChevronRight className="w-4 h-4 text-[var(--color-text-muted)]" />
            </div>
          </div>
        </div>
      </div>

      {/* Help Modal: Media Priority Strategy */}
      <Modal
        isOpen={helpModal === 'priority'}
        onClose={() => setHelpModal(null)}
        title={t.subPages.media.presenceConfig.mediaPriority.modal.title}
        subtitle={t.subPages.media.presenceConfig.mediaPriority.modal.desc}
        footer={
          <Button size="sm" variant="primary" onClick={() => setHelpModal(null)}>
            {t.buttons.understood}
          </Button>
        }
      >
        <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          <p>
            <strong>{t.choices.mediaPriority.priorityPlaying}:</strong> {t.subPages.media.presenceConfig.mediaPriority.modal.details.priorityPlaying}
          </p>
          <p>
            <strong>{t.choices.mediaPriority.switchesBetween}:</strong> {t.subPages.media.presenceConfig.mediaPriority.modal.details.switchesBetween}
          </p>
        </div>
      </Modal>

      {/* Help Modal: Paused Media Resolution */}
      <Modal
        isOpen={helpModal === 'paused'}
        onClose={() => setHelpModal(null)}
        title={t.subPages.media.presenceConfig.pausedResolution.title}
        subtitle={t.subPages.media.presenceConfig.pausedResolution.modal.desc}
        footer={
          <Button size="sm" variant="primary" onClick={() => setHelpModal(null)}>
            {t.buttons.understood}
          </Button>
        }
      >
        <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          <p>
            <strong>{t.choices.pausedResolution.showPaused}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.showPaused}
          </p>
          <p>
            <strong>{t.choices.pausedResolution.fallbackApp}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.fallback}
          </p>
          <p>
            <strong>{t.choices.pausedResolution.hidePaused}:</strong> {t.subPages.media.presenceConfig.pausedResolution.modal.details.hidePaused}
          </p>
        </div>
      </Modal>

      {/* Help Modal: Media Type Resolution */}
      <Modal
        isOpen={helpModal === 'type'}
        onClose={() => setHelpModal(null)}
        title={t.subPages.media.presenceConfig.typeResolution.modal.title}
        subtitle={t.subPages.media.presenceConfig.typeResolution.desc}
        footer={
          <Button size="sm" variant="primary" onClick={() => setHelpModal(null)}>
            {t.buttons.understood}
          </Button>
        }
      >
        <div className="space-y-3 text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
          <p>
            <strong>{t.choices.typeResolution.autoAdaptive}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.autoAdaptive}
          </p>
          <p>
            <strong>{t.choices.typeResolution.profileOverride}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.profileOverride}
          </p>
          <p>
            <strong>{t.choices.typeResolution.perApp}:</strong> {t.subPages.media.presenceConfig.typeResolution.modal.details.perApp}
          </p>
        </div>
      </Modal>

      {/* Picker Modal: App Profile Override / Media Type Cycling */}
      <Modal
        isOpen={typePicker !== null}
        onClose={() => setTypePicker(null)}
        title={typePicker === 'cycling'
          ? t.choices.typeResolution.cycling
          : t.choices.typeResolution.profileOverride}
        footer={
          <Button size="sm" variant="outline" onClick={() => setTypePicker(null)}>
            {t.buttons.close}
          </Button>
        }
      >
        <div className="space-y-3">
          <p className="text-[11px] leading-snug" style={{ color: 'var(--color-text-muted)' }}>
            {typePicker === 'cycling'
              ? t.subPages.media.presenceConfig.typeResolution.modal.details.cycling
              : t.subPages.media.presenceConfig.typeResolution.modal.details.profileOverride}
          </p>

          {/* Upper section: selected applications */}
          {pickerSelected.length === 0 ? (
            <p className="py-3 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {t.subPages.media.presenceConfig.typePicker.empty}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {installedApps
                .filter(app => pickerSelected.includes(app.packageName))
                .map(app => (
                  <button
                    key={app.packageName}
                    type="button"
                    onClick={() => togglePickerApp(app.packageName)}
                    className="flex flex-col items-center gap-1 cursor-pointer active:scale-95"
                    title={app.systemLabel}
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border"
                      style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
                    >
                      {appIcon(app) ? (
                        <img src={appIcon(app)!} alt={`${app.systemLabel} icon`} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
                          {app.systemLabel.trim().charAt(0).toUpperCase() || '?'}
                        </span>
                      )}
                    </span>
                    <span className="w-full truncate text-center text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {app.systemLabel}
                    </span>
                  </button>
                ))}
            </div>
          )}

          <div className="border-t" style={{ borderColor: 'var(--color-border)' }} />

          {/* Lower section: available applications */}
          <p className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>
            {t.subPages.media.presenceConfig.typePicker.available}
          </p>
          {installedApps.length === 0 ? (
            <p className="py-3 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {t.subPages.application.catalogue.androidOnly}
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {installedApps.map(app => {
                const inThis = pickerSelected.includes(app.packageName)
                const inOther = pickerOther.includes(app.packageName)
                return (
                  <button
                    key={app.packageName}
                    type="button"
                    onClick={() => togglePickerApp(app.packageName)}
                    className="flex flex-col items-center gap-1 cursor-pointer active:scale-95"
                    style={{ opacity: inThis ? 0.4 : inOther ? 0.5 : 1 }}
                    title={app.systemLabel}
                  >
                    <span
                      className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border"
                      style={{ backgroundColor: 'var(--color-bg-elevated)', borderColor: 'var(--color-border)' }}
                    >
                      {appIcon(app) ? (
                        <img src={appIcon(app)!} alt={`${app.systemLabel} icon`} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-sm font-bold" style={{ color: 'var(--color-accent)' }}>
                          {app.systemLabel.trim().charAt(0).toUpperCase() || '?'}
                        </span>
                      )}
                    </span>
                    <span className="w-full truncate text-center text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                      {app.systemLabel}
                    </span>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}
