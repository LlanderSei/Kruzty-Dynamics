import React, { useState, useEffect } from 'react'
import { UserCheck } from 'lucide-react'
import type { DiscordAccount } from '../../types'
import { fetchDiscordUserProfile, buildDiscordOAuthUrl, addLog } from './discordAuth'
import { useTranslation } from '../../i18n/useTranslation'
import { EmptyState } from './av.EmptyState'
import { AccountCard } from './av.AccountCard'
import { AccountRow } from './av.AccountRow'
import { LoginFab } from './av.LoginFab'
import { LoginModal } from './av.LoginModal'
import { DeleteModal } from './av.DeleteModal'

interface AccountsViewProps {
  accounts: DiscordAccount[]
  activeAccount: DiscordAccount | null
  presenceAccountIds: string[]
  onAddAccount: (account: DiscordAccount) => void
  onRemoveAccount: (id: string) => void
  onAddToPresenceList: (id: string) => void
  onRemoveFromPresenceList: (id: string) => void
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  activeAccount,
  presenceAccountIds,
  onAddAccount,
  onRemoveAccount,
  onAddToPresenceList,
  onRemoveFromPresenceList,
}) => {
  const { t } = useTranslation()
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [loginError, setLoginError] = useState('')
  const [accountToDelete, setAccountToDelete] = useState<DiscordAccount | null>(null)
  const [isValidatingToken, setIsValidatingToken] = useState(false)

  // Listen for Discord token captured from native In-App Login Portal
  useEffect(() => {
    const handleSocialAccountLinked = (event: Event) => {
      const account = (event as CustomEvent<DiscordAccount>).detail
      if (!account?.id) return
      if (accounts.some(existing => existing.id === account.id)) {
        window.dispatchEvent(new CustomEvent('app-toast', {
          detail: { message: t.toast.duplicateAccount },
        }))
        setIsLoginModalOpen(false)
        setLoginError('')
        return
      }
      onAddAccount({ ...account, socialSdkLinked: true, isActive: accounts.length === 0 })
      const nextPresenceIds = accounts.length === 0
        ? [account.id]
        : (presenceAccountIds.includes(account.id) ? presenceAccountIds : [...presenceAccountIds, account.id])
      window.dispatchEvent(new CustomEvent('app-toast', {
        detail: { message: `Discord account linked: ${account.displayName || account.username}.` },
      }))
      addLog('info', `Presence account added: ${account.displayName || account.username} (${account.id})`)
      window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
        detail: { activeAccountIds: nextPresenceIds },
      }))
      setIsLoginModalOpen(false)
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
        addLog('info', `AccountsView: token captured from native portal (len=${token.length})`)
        setIsValidatingToken(true)
        setLoginError('')
        const result = await fetchDiscordUserProfile(token)
        setIsValidatingToken(false)

        if (result.success && result.account) {
          addLog('info', `AccountsView: native portal login SUCCESS id=${result.account.id} username=${result.account.username}`)
          onAddAccount(result.account)
          setIsLoginModalOpen(false)
        } else {
          addLog('error', `AccountsView: native portal login FAILED ${result.error}`)
          const fallbackAccount: DiscordAccount = {
            id: String(Date.now()),
            username: 'DiscordUser',
            displayName: 'Discord User',
            token: token.trim(),
            isActive: accounts.length === 0,
            avatarUrl: 'https://api.dicebear.com/7.x/identicon/svg?seed=discord',
          }
          onAddAccount(fallbackAccount)
          setIsLoginModalOpen(false)
        }
      }
    }

    window.addEventListener('discordTokenCaptured', handleCaptured)
    return () => {
      window.removeEventListener('discordSocialAccountLinked', handleSocialAccountLinked)
      window.removeEventListener('discordSocialLoginError', handleSocialLoginError)
      window.removeEventListener('discordTokenCaptured', handleCaptured)
    }
  }, [accounts, onAddAccount, t.toast.duplicateAccount, activeAccount?.id, presenceAccountIds])

  const inactiveAccounts = accounts.filter(a => a.id !== activeAccount?.id)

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

  const confirmDelete = () => {
    if (accountToDelete) {
      window.AndroidNativeBridge?.removeDiscordSocialAccount?.(accountToDelete.id)
      onRemoveAccount(accountToDelete.id)
      setAccountToDelete(null)
    }
  }

  const togglePresence = (id: string) => {
    if (presenceAccountIds.includes(id)) {
      onRemoveFromPresenceList(id)
      const account = accounts.find(a => a.id === id)
      addLog('info', `Presence account removed: ${account?.displayName || account?.username || id} (${id})`)
      window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
        detail: { activeAccountIds: presenceAccountIds.filter(existing => existing !== id) },
      }))
    } else {
      onAddToPresenceList(id)
      const account = accounts.find(a => a.id === id)
      addLog('info', `Presence account added: ${account?.displayName || account?.username || id} (${id})`)
      window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
        detail: { activeAccountIds: [...presenceAccountIds, id] },
      }))
    }
  }

  const unuseActive = () => {
    if (!activeAccount) return
    onRemoveFromPresenceList(activeAccount.id)
    addLog('info', `Presence account removed: ${activeAccount.displayName || activeAccount.username} (${activeAccount.id})`)
    window.dispatchEvent(new CustomEvent('kd-presence-config-changed', {
      detail: { activeAccountIds: presenceAccountIds.filter(id => id !== activeAccount.id) },
    }))
  }

  return (
    <div className="flex-1 flex flex-col relative w-full h-full pb-20">
      {/* State 1: No accounts logged in at all */}
      {accounts.length === 0 && <EmptyState onLogin={() => setIsLoginModalOpen(true)} />}

      {/* State 2: At least 1 account exists */}
      {accounts.length > 0 && (
        <div className="space-y-6">
          {/* Top Section: Currently Logged In / Used Account */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {t.pages.accounts.body.hasAccount.currentAccount}
              </span>
              {activeAccount && (
                <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  {t.pages.accounts.body.hasAccount.activePresence}
                </span>
              )}
            </div>

            {activeAccount ? (
              <AccountCard
                account={activeAccount}
                onUnuse={unuseActive}
                onDelete={setAccountToDelete}
              />
            ) : (
              <div
                className="p-4 rounded-2xl border text-center space-y-1.5"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <UserCheck className="w-5 h-5 mx-auto opacity-50" />
                <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
                  {t.pages.accounts.body.hasAccount.noActiveAccount}
                </p>
              </div>
            )}
          </section>

          {/* Bottom Section: Accounts List */}
          <section className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ color: 'var(--color-text-muted)' }}
              >
                {t.pages.accounts.body.hasAccount.storedAccounts} ({inactiveAccounts.length})
              </span>
            </div>

            {inactiveAccounts.length === 0 ? (
              <div
                className="p-5 rounded-2xl border text-center my-2"
                style={{
                  backgroundColor: 'var(--color-bg-surface)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {t.pages.accounts.body.hasAccount.buttons.addAccount}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {inactiveAccounts.map(account => (
                  <AccountRow
                    key={account.id}
                    account={account}
                    inPresenceList={presenceAccountIds.includes(account.id)}
                    onTogglePresence={togglePresence}
                    onDelete={setAccountToDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* FAB Discord Button (Shows only if at least 1 account is logged in) */}
      {accounts.length > 0 && <LoginFab onOpen={() => setIsLoginModalOpen(true)} />}

      <LoginModal
        open={isLoginModalOpen}
        isValidatingToken={isValidatingToken}
        loginError={loginError}
        onClose={() => {
          setIsLoginModalOpen(false)
          setLoginError('')
        }}
        onOpenPortal={handleOpenLoginPortal}
      />

      <DeleteModal
        account={accountToDelete}
        onClose={() => setAccountToDelete(null)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}