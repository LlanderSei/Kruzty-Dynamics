import React, { useState, useEffect } from 'react'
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
import { ConfigHeader } from './mpc.ConfigHeader'
import { LinkRow } from './mpc.LinkRow'
import { MediaPriorityCard } from './mpc.MediaPriorityCard'
import { MediaScopeCard } from './mpc.MediaScopeCard'
import { TypeResolutionCard } from './mpc.TypeResolutionCard'
import { ShortStatusCard } from './mpc.ShortStatusCard'
import { TimeRemainingCard } from './mpc.TimeRemainingCard'
import { PausedResolutionCard } from './mpc.PausedResolutionCard'
import { HelpModals } from './mpc.HelpModals'
import { TypePickerModal } from './mpc.TypePickerModal'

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
      <ConfigHeader
        title={t.subPages.media.presenceConfig.title}
        subtitle={t.subPages.media.presenceConfig.subtitle}
        onBack={onBack}
      />

      {/* Body: Scrollable Column */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain relative">
        <div className="max-w-xl w-full mx-auto p-4 space-y-3 pb-24">
          {/* Option 1: Media Priority */}
          <MediaPriorityCard
            mode={priorityMode}
            onChange={setPriorityMode}
            onHelp={() => setHelpModal('priority')}
          />

          {/* Option 2: Media Detection Scope */}
          <MediaScopeCard scope={mediaScope} onChange={setMediaScope} />

          {/* Option 3: Media Type Resolution */}
          <TypeResolutionCard
            mode={activityTypeMode}
            overrideCount={typeOverrideApps.length}
            cyclingCount={typeCyclingApps.length}
            onModeChange={setActivityTypeMode}
            onOpenPicker={setTypePicker}
            onHelp={() => setHelpModal('type')}
          />

          {/* Option 4: Short Status Line */}
          <ShortStatusCard value={shortStatus} onChange={setShortStatus} />

          {/* Option 5: Time Remaining */}
          <TimeRemainingCard enabled={timeRemaining} onChange={setTimeRemaining} />

          {/* Option 6: Paused Media Resolution */}
          <PausedResolutionCard
            resolution={pausedResolution}
            onChange={setPausedResolution}
            onHelp={() => setHelpModal('paused')}
          />

          {/* Link 7: Status Field Configuration */}
          <LinkRow
            title={t.subPages.media.presenceConfig.statusFieldConfig.title}
            desc={t.subPages.media.presenceConfig.statusFieldConfig.desc}
            onClick={onNavigateToStatusFields}
          />
        </div>
      </div>

      <HelpModals kind={helpModal} onClose={() => setHelpModal(null)} />

      <TypePickerModal
        kind={typePicker}
        selected={pickerSelected}
        other={pickerOther}
        installedApps={installedApps}
        onClose={() => setTypePicker(null)}
        onToggle={togglePickerApp}
      />
    </div>
  )
}