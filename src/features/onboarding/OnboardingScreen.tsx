import React, { useState, useEffect } from 'react'
import { CheckCircle2, ChevronRight, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '../../components/Button'
import { Divider } from '../../components/Divider'
import { usePermissions } from '../permissions/usePermissions'
import { useAccounts } from '../accounts/useAccounts'
import { useTheme } from '../settings/ThemeContext'
import { useAppSettings } from '../settings/useAppSettings'
import { useTranslation } from '../../i18n/useTranslation'
import { fetchDiscordUserProfile, buildDiscordOAuthUrl, addLog } from '../accounts/discordAuth'
import type { DiscordAccount } from '../../types'
import { SectionHeader } from './os.SectionHeader'
import { NotificationAccess } from './os.NotificationAccess'
import { UsageStatsAccess } from './os.UsageStatsAccess'
import { BatteryOptimization } from './os.BatteryOptimization'
import { ForegroundNotification } from './os.ForegroundNotification'
import { DiscordLoginOption } from './os.DiscordLoginOption'
import { ThemeOption } from './os.ThemeOption'
import { LanguageOption } from './os.LanguageOption'
import { NotificationAccessModal } from './os.NotificationAccessModal'
import { UsageStatsModal } from './os.UsageStatsModal'
import { BatteryModal } from './os.BatteryModal'
import { PostNotificationModal } from './os.PostNotificationModal'
import { DiscordLoginModal } from './os.DiscordLoginModal'
import { ThemeModal } from './os.ThemeModal'
import { LanguageModal } from './os.LanguageModal'

interface OnboardingScreenProps {
  onComplete: () => void
}

type ModalType =
  | 'perm_notification'
  | 'perm_usage'
  | 'perm_battery'
  | 'perm_post_notifications'
  | 'discord_login'
  | 'theme'
  | 'language'
  | null

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { permissions, requestPermission } = usePermissions()
  const { accounts, activeAccount, addAccount, removeAccount } = useAccounts()
  const { theme, setMode, setAccentColor } = useTheme()
  const { settings, setLanguage } = useAppSettings()
  const { t } = useTranslation()

  const [activeModal, setActiveModal] = useState<ModalType>(null)

  // Discord Login state in modal
  const [loginError, setLoginError] = useState('')
  const [isValidatingToken, setIsValidatingToken] = useState(false)

  // Listen for Discord token captured from native In-App Login Portal
  useEffect(() => {
    const handleSocialAccountLinked = (event: Event) => {
      const account = (event as CustomEvent<DiscordAccount>).detail
      if (!account?.id) return
      if (accounts.some(existing => existing.id === account.id)) {
        window.dispatchEvent(new CustomEvent('app-toast', {
          detail: { message: `Presence link saved for ${account.displayName || account.username}.` },
        }))
      } else {
        addAccount({ ...account, socialSdkLinked: true, isActive: accounts.length === 0 })
      }
      window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
        detail: { activeAccountIds: accounts.length === 0 ? [account.id] : (activeAccount ? [activeAccount.id] : []) },
      }))
      setActiveModal(null)
      setLoginError('')
    }
    const handleSocialLoginError = (event: Event) => {
      const message = (event as CustomEvent<{ message?: string }>).detail?.message
      setLoginError(message || 'Discord account linking failed.')
    }
    window.addEventListener('discordSocialAccountLinked', handleSocialAccountLinked)
    window.addEventListener('discordSocialLoginError', handleSocialLoginError)
    const handleCaptured = async (e: Event) => {
      const token = (e as CustomEvent<{ token?: string }>).detail?.token
      if (token) {
        addLog('info', `Onboarding: token captured from native portal (len=${token.length})`)
        setIsValidatingToken(true)
        setLoginError('')
        const result = await fetchDiscordUserProfile(token)
        setIsValidatingToken(false)

        if (result.success && result.account) {
          addLog('info', `Onboarding: native portal login SUCCESS id=${result.account.id} username=${result.account.username}`)
          addAccount(result.account)
          setActiveModal(null)
        } else {
          addLog('error', `Onboarding: native portal login FAILED ${result.error}`)
          const fallbackAccount: DiscordAccount = {
            id: String(Date.now()),
            username: 'DiscordUser',
            displayName: 'Discord User',
            token: token.trim(),
            isActive: accounts.length === 0,
            avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=discord',
          }
          addAccount(fallbackAccount)
          setActiveModal(null)
        }
      }
    }

    window.addEventListener('discordTokenCaptured', handleCaptured)
    return () => {
      window.removeEventListener('discordSocialAccountLinked', handleSocialAccountLinked)
      window.removeEventListener('discordSocialLoginError', handleSocialLoginError)
      window.removeEventListener('discordTokenCaptured', handleCaptured)
    }
  }, [accounts, addAccount, activeAccount])

  // Listen for Discord OAuth2 token from popup callback (web/dev mode)
  useEffect(() => {
    const handleOAuthMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return
      if (e.data?.type === 'DISCORD_TOKEN') {
        const token = e.data.token
        if (token) {
          setIsValidatingToken(true)
          setLoginError('')
          fetchDiscordUserProfile(token).then((result) => {
            setIsValidatingToken(false)
            if (result.success && result.account) {
              addAccount(result.account)
              setActiveModal(null)
            } else {
              setLoginError(result.error || 'Failed to fetch Discord profile')
            }
          })
        }
      }
    }

    window.addEventListener('message', handleOAuthMessage)
    return () => window.removeEventListener('message', handleOAuthMessage)
  }, [accounts.length, addAccount])

  const accountCount = accounts.length

  // Check if all permissions are granted and at least 1 account is connected
  const allPermissionsGranted =
    permissions.notificationListener &&
    permissions.usageStats &&
    permissions.batteryOptimizationsIgnored &&
    permissions.postNotifications

  const hasAccount = accountCount > 0
  const isFullyConfigured = allPermissionsGranted && hasAccount

  const footerButtonText = isFullyConfigured
    ? t.onboarding.footer.buttons.finishSetup
    : hasAccount
      ? t.onboarding.footer.buttons.continueForNow
      : t.onboarding.footer.buttons.skipForNow

  const handleOpenLoginPortal = () => {
    // Android native bridge: opens in-app WebView OAuth2 portal
    if (window.AndroidNativeBridge?.openDiscordLoginPortal) {
      window.AndroidNativeBridge.openDiscordLoginPortal()
      return
    }

    // Web / dev mode: OAuth2 Implicit Flow via popup
    const clientId = '1572590527562391713'
    const redirectUri = 'https://discord.com'
    const oauthUrl = buildDiscordOAuthUrl({ clientId, redirectUri })

    const popup = window.open(
      oauthUrl,
      'discord-auth',
      'width=500,height=600,left=100,top=100'
    )

    if (!popup) {
      alert(
        'Popup was blocked by your browser. Please allow popups for this site, ' +
        'then try opening the Discord login portal again.'
      )
      return
    }

    // Detect when the popup navigates (Discord redirects to discord.com#access_token=...)
    const pollPopup = setInterval(() => {
      try {
        if (popup.closed) {
          clearInterval(pollPopup)
          setLoginError('Discord login window closed before sign-in completed. Try the portal again.')
        }
      } catch {
        // Cross-origin access blocked — Discord handled the redirect
        clearInterval(pollPopup)
        setLoginError('Discord login window closed before sign-in completed. Try the portal again.')
      }
    }, 1000)
  }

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
        className="shrink-0 px-4 pb-3 border-b z-10 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
          paddingTop: 'calc(0.75rem + env(safe-area-inset-top))',
        }}
      >
        <div className="max-w-xl mx-auto w-full space-y-1">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: 'var(--color-accent)' }}
            />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">{t.onboarding.surface.title}</h1>
          </div>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {t.onboarding.surface.subtitle}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] pt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>{t.onboarding.surface.privacyNotice}</span>
          </div>
        </div>
      </header>

      {/* Middle Scrollable Area */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain w-full max-w-xl mx-auto px-4 py-4 space-y-4">
        {/* Section 1: Permissions Control */}
        <section className="space-y-2.5">
          <SectionHeader
            title={t.onboarding.surface.permissionsSection.title}
            desc={t.onboarding.surface.permissionsSection.desc}
          />

          <div className="space-y-2">
            <NotificationAccess
              granted={permissions.notificationListener}
              onGrant={() => setActiveModal('perm_notification')}
            />
            <UsageStatsAccess
              granted={permissions.usageStats}
              onGrant={() => setActiveModal('perm_usage')}
            />
            <BatteryOptimization
              granted={permissions.batteryOptimizationsIgnored}
              onGrant={() => setActiveModal('perm_battery')}
            />
            <ForegroundNotification
              granted={permissions.postNotifications}
              onGrant={() => setActiveModal('perm_post_notifications')}
            />
          </div>
        </section>

        {/* Divider */}
        <Divider />

        {/* Section 2: User Control */}
        <section className="space-y-2.5">
          <SectionHeader
            title={t.onboarding.surface.userSection.title}
            desc={t.onboarding.surface.userSection.desc}
          />

          <div className="space-y-2">
            <DiscordLoginOption
              accounts={accounts}
              activeAccount={activeAccount}
              onOpen={() => setActiveModal('discord_login')}
            />
            <ThemeOption
              mode={theme.mode}
              accentColor={theme.customAccentColor}
              onOpen={() => setActiveModal('theme')}
            />
            <LanguageOption
              language={settings.language}
              onOpen={() => setActiveModal('language')}
            />
          </div>
        </section>
      </div>

      {/* Fixed Bottom Footer */}
      <footer
        className="shrink-0 z-20 w-full border-t backdrop-blur-md px-4 pt-2.5"
        style={{
          backgroundColor: 'var(--color-bg-surface)',
          borderColor: 'var(--color-border)',
          paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))',
        }}
      >
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            {isFullyConfigured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500 font-medium">{t.onboarding.footer.allSet}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--color-accent)' }} />
                <span>{t.onboarding.footer.readyWhenYouAre}</span>
              </>
            )}
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={onComplete}
            icon={<ChevronRight className="w-4 h-4" />}
            iconPosition="right"
          >
            {footerButtonText}
          </Button>
        </div>
      </footer>

      {/* Modals */}
      <NotificationAccessModal
        open={activeModal === 'perm_notification' && !permissions.notificationListener}
        onClose={() => setActiveModal(null)}
        onOpenSettings={() => {
          requestPermission('notificationListener')
          setActiveModal(null)
        }}
      />
      <UsageStatsModal
        open={activeModal === 'perm_usage' && !permissions.usageStats}
        onClose={() => setActiveModal(null)}
        onOpen={() => {
          requestPermission('usageStats')
          setActiveModal(null)
        }}
      />
      <BatteryModal
        open={activeModal === 'perm_battery' && !permissions.batteryOptimizationsIgnored}
        onClose={() => setActiveModal(null)}
        onExempt={() => {
          requestPermission('batteryOptimizationsIgnored')
          setActiveModal(null)
        }}
      />
      <PostNotificationModal
        open={activeModal === 'perm_post_notifications' && !permissions.postNotifications}
        onClose={() => setActiveModal(null)}
        onAllow={() => {
          requestPermission('postNotifications')
          setActiveModal(null)
        }}
      />
      <DiscordLoginModal
        open={activeModal === 'discord_login'}
        onClose={() => setActiveModal(null)}
        accounts={accounts}
        onRemoveAccount={removeAccount}
        onOpenPortal={handleOpenLoginPortal}
        isValidatingToken={isValidatingToken}
        loginError={loginError}
      />
      <ThemeModal
        open={activeModal === 'theme'}
        onClose={() => setActiveModal(null)}
        mode={theme.mode}
        customAccentColor={theme.customAccentColor}
        onModeChange={setMode}
        onAccentChange={setAccentColor}
      />
      <LanguageModal
        open={activeModal === 'language'}
        onClose={() => setActiveModal(null)}
        currentLanguage={settings.language}
        onSelect={language => {
          setLanguage(language)
          setActiveModal(null)
        }}
      />
    </div>
  )
}