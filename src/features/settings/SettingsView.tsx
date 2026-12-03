import React, { useEffect, useState } from 'react'
import { getVersion } from '@tauri-apps/api/app'
import {
  Palette,
  Globe,
  SlidersHorizontal,
  KeyRound,
  Hash,
  ShieldCheck,
  Trash2,
  RotateCcw,
  LoaderCircle,
  BellRing,
} from 'lucide-react'
import { useTheme } from './ThemeContext'
import { useAppSettings } from './useAppSettings'
import { usePermissions } from '../permissions/usePermissions'
import { openExternalUrl } from '../../utils/externalLinks'
import { useTranslation } from '../../i18n/useTranslation'
import { findNewerRelease } from '../../utils/appUpdates'
import { AppInfoCard } from './sv.AppInfoCard'
import { SettingsRow } from './sv.SettingsRow'
import { ThemeModal } from './sv.ThemeModal'
import { LanguageModal } from './sv.LanguageModal'
import { GlobalDefaultsModal } from './sv.GlobalDefaultsModal'
import { ImgbbModal } from './sv.ImgbbModal'
import { DiscordIdModal } from './sv.DiscordIdModal'
import { PermissionsModal } from './sv.PermissionsModal'
import { ClearCacheModal } from './sv.ClearCacheModal'
import { CreditsModal } from './sv.CreditsModal'

interface SettingsViewProps {
  onNavigateToNotificationProjection?: () => void
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onNavigateToNotificationProjection }) => {
  const { theme } = useTheme()
  const { t } = useTranslation()
  const [appVersion, setAppVersion] = useState('1.0.0')
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false)
  const {
    settings,
    cachedImageCount,
    customIconCount,
    setLanguage,
    setCustomImgbbKey,
    setCustomDiscordAppId,
    setGlobalActivityType,
    setGlobalActivityStatus,
    clearImageCache,
  } = useAppSettings()
  const { permissions, requestPermission } = usePermissions()

  useEffect(() => {
    let isMounted = true
    void getVersion()
      .then(version => {
        if (isMounted) setAppVersion(version)
      })
      .catch(() => {})

    return () => {
      isMounted = false
    }
  }, [])

  const grantedRequiredPermissionCount = [
    permissions.usageStats,
    permissions.notificationListener,
    permissions.postNotifications,
  ].filter(Boolean).length
  const requiredPermissionsGranted = grantedRequiredPermissionCount === 3
  const permissionSummary = requiredPermissionsGranted
    ? permissions.batteryOptimizationsIgnored ? t.tags.allGranted : t.tags.granted
    : `${grantedRequiredPermissionCount}/3 • ${t.tags.granted}`

  // Modals
  const [activeModal, setActiveModal] = useState<
    | 'theme'
    | 'language'
    | 'global-defaults'
    | 'imgbb'
    | 'discord-id'
    | 'permissions'
    | 'clear-cache'
    | 'credits'
    | null
  >(null)

  // Local modal form states
  const [tempImgbbKey, setTempImgbbKey] = useState('')
  const [tempDiscordAppId, setTempDiscordAppId] = useState('')
  const [cacheClearedSuccess, setCacheClearedSuccess] = useState<string | null>(null)

  const handleOpenImgbbModal = () => {
    setTempImgbbKey('')
    setActiveModal('imgbb')
  }

  const handleOpenDiscordIdModal = () => {
    setTempDiscordAppId(settings.customDiscordAppId || '')
    setActiveModal('discord-id')
  }

  const handleSaveImgbb = (e: React.FormEvent) => {
    e.preventDefault()
    const nextKey = tempImgbbKey.trim()
    if (nextKey) setCustomImgbbKey(nextKey)
    setActiveModal(null)
  }

  const handleSaveDiscordId = (e: React.FormEvent) => {
    e.preventDefault()
    setCustomDiscordAppId(tempDiscordAppId)
    setActiveModal(null)
  }

  const handleConfirmClearCache = (includeCustomIcons: boolean) => {
    clearImageCache(includeCustomIcons)
    setCacheClearedSuccess(includeCustomIcons ? t.modals.settings.deleteCachedUrls.clearedAll : t.modals.settings.deleteCachedUrls.clearedKeeping)
    setTimeout(() => {
      setCacheClearedSuccess(null)
      setActiveModal(null)
    }, 1200)
  }

  const handleCheckForUpdates = async () => {
    if (isCheckingUpdates) return
    setIsCheckingUpdates(true)
    try {
      const version = await getVersion()
      setAppVersion(version)
      const release = await findNewerRelease(version)
      const message = release ? t.toast.updateDetected : t.toast.latestVersion
      window.dispatchEvent(new CustomEvent('app-toast', { detail: { message } }))
      if (release) window.setTimeout(() => openExternalUrl(release.url), 500)
    } catch {
      window.dispatchEvent(new CustomEvent('app-toast', { detail: { message: t.toast.updateCheckFailed } }))
    } finally {
      setIsCheckingUpdates(false)
    }
  }

  const tagStyle = (active: boolean) => ({
    backgroundColor: 'var(--color-bg-elevated)',
    borderColor: 'var(--color-border)',
    color: active ? 'var(--color-accent)' : 'var(--color-text-muted)',
  })

  return (
    <div className="flex-1 flex flex-col w-full h-full space-y-4 pb-24">
      {/* Top App Info Card */}
      <AppInfoCard version={appVersion} onOpenCredits={() => setActiveModal('credits')} />

      {/* Settings Options List */}
      <div className="space-y-2.5">
        <span
          className="text-[11px] font-bold uppercase tracking-wider px-1"
          style={{ color: 'var(--color-text-muted)' }}
        >
          {t.pages.settings.appPreferences.title}
        </span>

        {/* Check for app updates */}
        <button
          type="button"
          onClick={() => void handleCheckForUpdates()}
          disabled={isCheckingUpdates}
          aria-label={isCheckingUpdates ? t.tags.checkingUpdates : t.pages.settings.appPreferences.checkUpdates.title}
          className="w-full p-3.5 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all hover:border-[var(--color-accent)] active:scale-[0.99] disabled:cursor-default"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                color: 'var(--color-text-muted)',
              }}
            >
              <RotateCcw className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-semibold leading-tight">{t.pages.settings.appPreferences.checkUpdates.title}</h4>
              <p className="text-[11px] leading-snug mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                {t.pages.settings.appPreferences.checkUpdates.desc}
              </p>
            </div>
          </div>
          <span className="shrink-0 text-xs font-semibold text-emerald-500">
            {isCheckingUpdates ? <LoaderCircle className="w-4 h-4 animate-spin" /> : t.tags.check}
          </span>
        </button>

        {/* Notification status projection */}
        <SettingsRow
          icon={<BellRing className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.notificationProjection.title}
          desc={t.pages.settings.appPreferences.notificationProjection.desc}
          onClick={onNavigateToNotificationProjection}
        />

        {/* 1. Themes and Display */}
        <SettingsRow
          icon={<Palette className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.themes.title}
          desc={t.pages.settings.appPreferences.themes.desc}
          accentIcon
          onClick={() => setActiveModal('theme')}
          right={
            <div className="flex items-center gap-2">
              <span
                className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/20"
                style={{ backgroundColor: theme.customAccentColor }}
              />
              <span className="text-xs font-medium capitalize" style={{ color: 'var(--color-text-muted)' }}>
                {t.choices.theme[theme.mode]}
              </span>
            </div>
          }
        />

        {/* 2. Language */}
        <SettingsRow
          icon={<Globe className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.language.title}
          desc={`${t.pages.settings.appPreferences.language.desc} ${settings.language}`}
          onClick={() => setActiveModal('language')}
          right={
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              {settings.language}
            </span>
          }
        />

        {/* 3. Global Defaults */}
        <SettingsRow
          icon={<SlidersHorizontal className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.globalDefaults.title}
          desc={t.pages.settings.appPreferences.globalDefaults.desc}
          onClick={() => setActiveModal('global-defaults')}
          right={
            <div
              className="flex items-center gap-1.5 text-xs font-medium"
              style={{ color: 'var(--color-text-muted)' }}
            >
              <span>{[
                t.choices.activityType.playing,
                '',
                t.choices.activityType.listening,
                t.choices.activityType.watching,
                '',
                t.choices.activityType.competing,
              ][settings.globalActivityType]}</span>
              <span>•</span>
              <span>{t.choices.activityStatus[settings.globalActivityStatus === 'dnd' ? 'dnd' : settings.globalActivityStatus]}</span>
            </div>
          }
        />

        {/* 4. Set ImgBB API Key */}
        <SettingsRow
          icon={<KeyRound className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.imgBbKey.title}
          desc={t.pages.settings.appPreferences.imgBbKey.desc}
          onClick={handleOpenImgbbModal}
          right={
            <span
              className="text-[11px] px-2 py-0.5 rounded-md border font-medium"
              style={tagStyle(Boolean(settings.customImgbbKey))}
            >
              {settings.customImgbbKey ? t.tags.custom : t.tags.default}
            </span>
          }
        />

        {/* 5. Set Discord Application ID */}
        <SettingsRow
          icon={<Hash className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.discordAppId.title}
          desc={t.pages.settings.appPreferences.discordAppId.desc}
          onClick={handleOpenDiscordIdModal}
          right={
            <span
              className="text-[11px] px-2 py-0.5 rounded-md border font-medium"
              style={tagStyle(Boolean(settings.customDiscordAppId))}
            >
              {settings.customDiscordAppId ? t.tags.custom : t.tags.default}
            </span>
          }
        />

        {/* 6. Check Permissions */}
        <SettingsRow
          icon={<ShieldCheck className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.checkPermissions.title}
          desc={t.pages.settings.appPreferences.checkPermissions.desc}
          onClick={() => setActiveModal('permissions')}
          right={
            <span
              className="text-xs font-medium"
              style={{ color: requiredPermissionsGranted ? '#22c55e' : '#f59e0b' }}
            >
              {permissionSummary}
            </span>
          }
        />

        {/* 7. Delete Linked Image URLs */}
        <SettingsRow
          icon={<Trash2 className="w-4 h-4" />}
          title={t.pages.settings.appPreferences.deleteCachedUrls.title}
          desc={t.pages.settings.appPreferences.deleteCachedUrls.desc}
          danger
          onClick={() => setActiveModal('clear-cache')}
          right={
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md border shrink-0 text-zinc-400">
              {cachedImageCount} {t.tags.cached}
            </span>
          }
        />

        {/* Gap after Delete Linked Image URLs */}
        <div className="h-6 shrink-0" aria-hidden="true" />
      </div>

      {/* --- MODALS --- */}
      <ThemeModal open={activeModal === 'theme'} onClose={() => setActiveModal(null)} />

      <LanguageModal
        open={activeModal === 'language'}
        currentLanguage={settings.language}
        onClose={() => setActiveModal(null)}
        onSelect={language => {
          setLanguage(language)
          setActiveModal(null)
        }}
      />

      <GlobalDefaultsModal
        open={activeModal === 'global-defaults'}
        activityType={settings.globalActivityType}
        activityStatus={settings.globalActivityStatus}
        onClose={() => setActiveModal(null)}
        onActivityTypeChange={setGlobalActivityType}
        onActivityStatusChange={setGlobalActivityStatus}
      />

      <ImgbbModal
        open={activeModal === 'imgbb'}
        tempKey={tempImgbbKey}
        hasCustomKey={Boolean(settings.customImgbbKey)}
        onClose={() => setActiveModal(null)}
        onTempKeyChange={setTempImgbbKey}
        onReset={() => {
          setTempImgbbKey('')
          setCustomImgbbKey('')
        }}
        onSave={handleSaveImgbb}
      />

      <DiscordIdModal
        open={activeModal === 'discord-id'}
        tempId={tempDiscordAppId}
        hasCustomId={Boolean(settings.customDiscordAppId)}
        onClose={() => setActiveModal(null)}
        onTempIdChange={setTempDiscordAppId}
        onReset={() => {
          setTempDiscordAppId('')
          setCustomDiscordAppId('')
        }}
        onSave={handleSaveDiscordId}
      />

      <PermissionsModal
        open={activeModal === 'permissions'}
        permissions={permissions}
        onClose={() => setActiveModal(null)}
        onGrant={requestPermission}
      />

      <ClearCacheModal
        open={activeModal === 'clear-cache'}
        cachedCount={cachedImageCount}
        customCount={customIconCount}
        successMessage={cacheClearedSuccess}
        onClose={() => setActiveModal(null)}
        onClear={handleConfirmClearCache}
      />

      <CreditsModal open={activeModal === 'credits'} onClose={() => setActiveModal(null)} />
    </div>
  )
}