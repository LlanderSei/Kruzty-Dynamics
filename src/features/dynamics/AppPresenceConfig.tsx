import React, { useEffect, useState } from 'react'
import { useBackHandler } from '../navigation/useBackHandler'
import type { OutsideAppBehavior, AppTimestampMode } from '../../types'
import { useAppSettings } from '../settings/useAppSettings'
import { useTranslation } from '../../i18n/useTranslation'
import { notifyServiceConfigChanged } from '../dashboard/serviceConfig'
import { ConfigHeader } from './apc.ConfigHeader'
import { LinkRow } from './apc.LinkRow'
import { OutsidePoliciesCard } from './apc.OutsidePoliciesCard'
import { TimestampStrategyCard } from './apc.TimestampStrategyCard'
import { HelpModal } from './apc.HelpModal'
import type { FallbackFieldValues } from './apc.FallbackFields'

const APP_CONFIG_STORAGE_KEY = 'kd_app_presence_config'

interface StoredAppConfig extends FallbackFieldValues {
  outsidePolicy: OutsideAppBehavior
  timestampStrategy: AppTimestampMode
  customDateTime: string
}

const DEFAULT_APP_CONFIG: StoredAppConfig = {
  outsidePolicy: 'freeze',
  timestampStrategy: 'persistent',
  customDateTime: '',
  customName: 'Chilling on Phone',
  customDetails: 'Home Screen',
  customState: 'Away from apps',
  customSmallText: '',
  customSmallImage: '',
  customBigText: '',
  customBigImage: '',
}

function loadAppConfig(): StoredAppConfig {
  try {
    const saved = localStorage.getItem(APP_CONFIG_STORAGE_KEY)
    return saved ? { ...DEFAULT_APP_CONFIG, ...JSON.parse(saved) } : DEFAULT_APP_CONFIG
  } catch {
    return DEFAULT_APP_CONFIG
  }
}

interface AppPresenceConfigProps {
  onBack: () => void
  onNavigateToCatalogue: () => void
  onNavigateToStatusFields: () => void
}

export const AppPresenceConfig: React.FC<AppPresenceConfigProps> = ({
  onBack,
  onNavigateToCatalogue,
  onNavigateToStatusFields,
}) => {
  const { t } = useTranslation()
  const { settings } = useAppSettings()
  const [initialConfig] = useState(loadAppConfig)
  const [outsidePolicy, setOutsidePolicy] = useState<OutsideAppBehavior>(initialConfig.outsidePolicy)
  const [timestampStrategy, setTimestampStrategy] = useState<AppTimestampMode>(initialConfig.timestampStrategy)
  const [customDateTime, setCustomDateTime] = useState<string>(initialConfig.customDateTime)

  // Custom Fallback Fields when policy === 'custom'
  const [customName, setCustomName] = useState(initialConfig.customName)
  const [customDetails, setCustomDetails] = useState(initialConfig.customDetails)
  const [customState, setCustomState] = useState(initialConfig.customState)
  const [customSmallText, setCustomSmallText] = useState(initialConfig.customSmallText)
  const [customSmallImage, setCustomSmallImage] = useState(initialConfig.customSmallImage)
  const [customBigText, setCustomBigText] = useState(initialConfig.customBigText)
  const [customBigImage, setCustomBigImage] = useState(initialConfig.customBigImage)

  // Modals for Help
  const [helpModal, setHelpModal] = useState<'policy' | 'timestamp' | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(APP_CONFIG_STORAGE_KEY, JSON.stringify({
        outsidePolicy,
        timestampStrategy,
        customDateTime,
        customName,
        customDetails,
        customState,
        customSmallText,
        customSmallImage,
        customBigText,
        customBigImage,
      }))
      notifyServiceConfigChanged()
    } catch {
      // Keep the configuration active for this session if storage is unavailable.
    }
  }, [outsidePolicy, timestampStrategy, customDateTime, customName, customDetails, customState, customSmallText, customSmallImage, customBigText, customBigImage])

  useBackHandler(onBack)

  const fallbackValues: FallbackFieldValues = {
    customName,
    customDetails,
    customState,
    customSmallText,
    customSmallImage,
    customBigText,
    customBigImage,
  }

  const updateFallback = (patch: Partial<FallbackFieldValues>) => {
    if (patch.customName !== undefined) setCustomName(patch.customName)
    if (patch.customDetails !== undefined) setCustomDetails(patch.customDetails)
    if (patch.customState !== undefined) setCustomState(patch.customState)
    if (patch.customSmallText !== undefined) setCustomSmallText(patch.customSmallText)
    if (patch.customSmallImage !== undefined) setCustomSmallImage(patch.customSmallImage)
    if (patch.customBigText !== undefined) setCustomBigText(patch.customBigText)
    if (patch.customBigImage !== undefined) setCustomBigImage(patch.customBigImage)
  }

  return (
    <div
      className="h-screen w-screen flex flex-col justify-between overflow-hidden select-none"
      style={{
        backgroundColor: 'var(--color-bg-base)',
        color: 'var(--color-text-base)',
      }}
    >
      <ConfigHeader
        title={t.subPages.application.presenceConfig.title}
        subtitle={t.subPages.application.presenceConfig.subtitle}
        onBack={onBack}
      />

      {/* Body: Scrollable Column */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain relative">
        <div className="max-w-xl w-full mx-auto p-4 space-y-3 pb-24">
          {/* Link 1: Application Catalogue */}
          <LinkRow
            title={t.subPages.application.presenceConfig.catalogue.title}
            desc={t.subPages.application.presenceConfig.catalogue.desc}
            onClick={onNavigateToCatalogue}
          />

          {/* Option 2: Outside Detected App Policies */}
          <OutsidePoliciesCard
            policy={outsidePolicy}
            fallbackValues={fallbackValues}
            apiKey={settings.customImgbbKey}
            onPolicyChange={setOutsidePolicy}
            onFallbackChange={updateFallback}
            onHelp={() => setHelpModal('policy')}
          />

          {/* Option 3: Timestamp Strategy */}
          <TimestampStrategyCard
            strategy={timestampStrategy}
            customDateTime={customDateTime}
            onStrategyChange={setTimestampStrategy}
            onCustomDateTimeChange={setCustomDateTime}
            onHelp={() => setHelpModal('timestamp')}
          />

          {/* Link 4: Status Field Configuration */}
          <LinkRow
            title={t.subPages.application.presenceConfig.statusFieldConfig.title}
            desc={t.subPages.application.presenceConfig.statusFieldConfig.desc}
            onClick={onNavigateToStatusFields}
          />
        </div>
      </div>

      {/* Help Modal */}
      <HelpModal kind={helpModal} onClose={() => setHelpModal(null)} />
    </div>
  )
}