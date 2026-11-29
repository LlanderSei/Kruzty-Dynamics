import { useState, useEffect } from 'react'
import type { DiscordAccount } from '../../types'
import { TRANSLATIONS } from '../../i18n/translations'

const ACCOUNTS_STORAGE_KEY = 'kd_discord_accounts'
const PRESENCE_ACCOUNTS_STORAGE_KEY = 'kd_presence_account_ids'

function loadPresenceAccountIds(): string[] {
  try {
    const saved = localStorage.getItem(PRESENCE_ACCOUNTS_STORAGE_KEY)
    const parsed: unknown = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function useAccounts() {
  const [accounts, setAccounts] = useState<DiscordAccount[]>(() => {
    try {
      const saved = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      // Fallback
    }
    return []
  })
  const [presenceAccountIds, setPresenceAccountIds] = useState<string[]>(loadPresenceAccountIds)

  useEffect(() => {
    try {
      localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
    } catch {
      // Storage unavailable
    }
  }, [accounts])

  useEffect(() => {
    try {
      localStorage.setItem(PRESENCE_ACCOUNTS_STORAGE_KEY, JSON.stringify(presenceAccountIds))
    } catch {
      // Storage unavailable
    }
  }, [presenceAccountIds])

  // Drop ids whose accounts no longer exist
  useEffect(() => {
    setPresenceAccountIds(prev => {
      const valid = prev.filter(id => accounts.some(account => account.id === id))
      return valid.length === prev.length ? prev : valid
    })
  }, [accounts])

  const addAccount = (account: DiscordAccount) => {
    if (accounts.some(existing => existing.id === account.id)) {
      window.dispatchEvent(new CustomEvent('app-toast', {
        detail: { message: TRANSLATIONS.en_US.toast.duplicateAccount },
      }))
      return
    }

    setAccounts(prev => {
      if (prev.some(existing => existing.id === account.id)) return prev
      return prev.concat({ ...account, isActive: false })
    })
    setPresenceAccountIds(prev => (prev.includes(account.id) ? prev : prev.concat(account.id)))
  }

  const removeAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id))
    setPresenceAccountIds(prev => prev.filter(existing => existing !== id))
  }

  const addToPresenceList = (id: string) => {
    setPresenceAccountIds(prev => (prev.includes(id) ? prev : prev.concat(id)))
  }

  const removeFromPresenceList = (id: string) => {
    setPresenceAccountIds(prev => prev.filter(existing => existing !== id))
  }

  const presenceAccounts = presenceAccountIds
    .map(id => accounts.find(account => account.id === id))
    .filter((account): account is DiscordAccount => Boolean(account))
  const activeAccount = presenceAccounts[0] ?? null

  return {
    accounts,
    activeAccount,
    presenceAccountIds,
    presenceAccounts,
    addAccount,
    removeAccount,
    addToPresenceList,
    removeFromPresenceList,
  }
}