import React, { useState, useMemo, useEffect } from 'react'
import { Search, Filter, X, RotateCcw } from 'lucide-react'
import { useBackHandler } from '../navigation/useBackHandler'
import { useAppSettings } from '../settings/useAppSettings'
import type { AppProfile, AppActivityTypeSelection, AppStatusSelection } from '../../types'
import { notifyServiceConfigChanged } from '../dashboard/serviceConfig'
import { useTranslation } from '../../i18n/useTranslation'
import { CatalogueHeader } from './ac.CatalogueHeader'
import { AppRow } from './ac.AppRow'
import { FilterDrawer } from './ac.FilterDrawer'
import { BatchFabStack } from './ac.BatchFabStack'
import { CustomizeModal } from './ac.CustomizeModal'
import { BulkConfigureModal, type BulkConfig } from './ac.BulkConfigureModal'
import { ApplyConfirmModal } from './ac.ApplyConfirmModal'
import { DiscardConfirmModal } from './ac.DiscardConfirmModal'
import { StagedChangesModal, type StagedChangeEntry } from './ac.StagedChangesModal'
import { SelectionOptionsModal } from './ac.SelectionOptionsModal'
import { loadInstalledAppsCache, loadSavedProfiles, profilesForInstalledApps } from './ac.catalogStorage'

interface AppCatalogueProps {
  onBack: () => void
}

const APP_PROFILES_STORAGE_KEY = 'kd_app_profiles'

export const AppCatalogue: React.FC<AppCatalogueProps> = ({ onBack }) => {
  const { t } = useTranslation()
  const { settings } = useAppSettings()
  const [initialInstalledApps] = useState(loadInstalledAppsCache)
  const [savedProfilesOnLoad] = useState(loadSavedProfiles)
  const [apps, setApps] = useState<AppProfile[]>(() =>
    initialInstalledApps.length > 0
      ? profilesForInstalledApps(initialInstalledApps, savedProfilesOnLoad)
      : savedProfilesOnLoad
  )
  const [appIcons, setAppIcons] = useState<Record<string, string>>(() => Object.fromEntries(
    initialInstalledApps
      .filter(app => app.iconBase64)
      .map(app => [app.packageName, `data:image/png;base64,${app.iconBase64}`])
  ))
  const [stagedApps, setStagedApps] = useState<AppProfile[] | null>(null)
  const [isLoadingApps, setIsLoadingApps] = useState(initialInstalledApps.length === 0)
  const [appLoadError, setAppLoadError] = useState('')
  const [profilesLoaded, setProfilesLoaded] = useState(
    initialInstalledApps.length > 0 || savedProfilesOnLoad.length > 0
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [filterActive, setFilterActive] = useState(false)
  const [filterEnabledState, setFilterEnabledState] = useState<'all' | 'enabled' | 'disabled'>('all')
  const [filterActivityType, setFilterActivityType] = useState<AppActivityTypeSelection | 'all'>('all')
  const [filterActivityStatus, setFilterActivityStatus] = useState<AppStatusSelection | 'all'>('all')
  const [filterPlatform, setFilterPlatform] = useState<string | 'all'>('all')

  // Batch Operations Mode state
  const [isBatchMode, setIsBatchMode] = useState(false)
  const [selectedPackages, setSelectedPackages] = useState<Set<string>>(new Set())
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
  const [isBatchConfirmOpen, setIsBatchConfirmOpen] = useState(false)
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false)
  const [isStagedChangesModalOpen, setIsStagedChangesModalOpen] = useState(false)
  const [isSelectionModalOpen, setIsSelectionModalOpen] = useState(false)
  const [selectionAffectedByFilters, setSelectionAffectedByFilters] = useState(true)

  // Per-app customization modal
  const [customizingApp, setCustomizingApp] = useState<AppProfile | null>(null)

  useEffect(() => {
    const bridge = (window as Window & {
      AndroidNativeBridge?: { getInstalledAppsAsync?: (requestId: string) => void }
    }).AndroidNativeBridge

    if (!bridge?.getInstalledAppsAsync) {
      setApps(prev => prev.length > 0 ? prev : savedProfilesOnLoad)
      setAppLoadError(t.subPages.application.catalogue.androidOnly)
      setIsLoadingApps(false)
      setProfilesLoaded(true)
      return
    }

    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    const timeout = window.setTimeout(() => {
      setIsLoadingApps(false)
      setAppLoadError('App list refresh timed out. Showing the last saved app list.')
      setProfilesLoaded(true)
    }, 15000)

    const handleInstalledAppsLoaded = (event: Event) => {
      const detail = (event as CustomEvent<{ requestId: string; payload: string }>).detail
      if (detail.requestId !== requestId) return

      try {
        const installedApps = JSON.parse(detail.payload) as ReturnType<typeof loadInstalledAppsCache> | { error?: string }
        if (!Array.isArray(installedApps)) {
          throw new Error(installedApps.error || t.subPages.application.catalogue.loadAppsFailed)
        }

        try {
          localStorage.setItem('kd_installed_apps_cache', JSON.stringify(installedApps))
        } catch {
          // Continue with in-memory app data if the cache exceeds storage limits.
        }
        setAppIcons(Object.fromEntries(
          installedApps
            .filter(app => app.iconBase64)
            .map(app => [app.packageName, `data:image/png;base64,${app.iconBase64}`])
        ))
        setApps(prev => profilesForInstalledApps(
          installedApps,
          prev.length > 0 ? prev : loadSavedProfiles()
        ))
        setAppLoadError('')
      } catch (error) {
        setAppLoadError(error instanceof Error ? error.message : t.subPages.application.catalogue.loadAppsFailed)
      } finally {
        if (timeout !== undefined) window.clearTimeout(timeout)
        setIsLoadingApps(false)
        setProfilesLoaded(true)
      }
    }

    window.addEventListener('installedAppsLoaded', handleInstalledAppsLoaded)
    bridge.getInstalledAppsAsync(requestId)

    return () => {
      window.removeEventListener('installedAppsLoaded', handleInstalledAppsLoaded)
      window.clearTimeout(timeout)
    }
  }, [savedProfilesOnLoad, t.subPages.application.catalogue.androidOnly, t.subPages.application.catalogue.loadAppsFailed])

  useEffect(() => {
    if (!profilesLoaded) return
    try {
      localStorage.setItem(APP_PROFILES_STORAGE_KEY, JSON.stringify(apps))
      notifyServiceConfigChanged()
    } catch {
      // Keep profile changes active for this session if storage is unavailable.
    }
  }, [apps, profilesLoaded])

  const displayedApps = stagedApps ?? apps

  // Filtered Apps
  const filteredApps = useMemo(() => {
    return displayedApps.filter(app => {
      const matchesSearch =
        app.systemLabel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.projectedName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.packageName.toLowerCase().includes(searchQuery.toLowerCase())

      if (!matchesSearch) return false

      if (filterEnabledState === 'enabled' && !app.enabled) return false
      if (filterEnabledState === 'disabled' && app.enabled) return false

      if (filterActivityType !== 'all' && app.activityType !== filterActivityType) return false
      if (filterActivityStatus !== 'all' && (app.activityStatus || 'global') !== filterActivityStatus) return false
      if (filterPlatform !== 'all' && (app.platform || 'Android') !== filterPlatform) return false

      return true
    })
  }, [displayedApps, searchQuery, filterEnabledState, filterActivityType, filterActivityStatus, filterPlatform])

  const hasActiveFilters = filterEnabledState !== 'all' || filterActivityType !== 'all' ||
    filterActivityStatus !== 'all' || filterPlatform !== 'all'

  const enabledCount = useMemo(() => displayedApps.filter(a => a.enabled).length, [displayedApps])

  // Staged changes (batch mode): apps whose staged profile differs from the applied one
  const stagedChangeEntries = useMemo<StagedChangeEntry[]>(() => {
    if (!stagedApps) return []
    const originals = new Map(apps.map(app => [app.packageName, app]))
    const activityTypeLabel = (value: AppProfile['activityType']): string => {
      switch (value) {
        case 'global': return t.choices.globalDefault
        case 2: return t.choices.activityType.listening
        case 3: return t.choices.activityType.watching
        case 5: return t.choices.activityType.competing
        default: return t.choices.activityType.playing
      }
    }
    const activityStatusLabel = (value: AppProfile['activityStatus']): string => {
      switch (value) {
        case 'global': return t.choices.globalDefault
        case 'idle': return t.choices.activityStatus.idle
        case 'dnd': return t.choices.activityStatus.dnd
        case 'offline': return t.choices.activityStatus.offline
        case 'invisible': return t.choices.activityStatus.invisible
        case 'streaming': return t.choices.activityStatus.streaming
        default: return t.choices.activityStatus.online
      }
    }
    const staged = t.subPages.application.catalogue.stagedChanges
    const entries: StagedChangeEntry[] = []
    for (const app of stagedApps) {
      const original = originals.get(app.packageName)
      if (!original) continue
      const changes: Array<{ label: string; oldValue: string; newValue: string }> = []
      if (Boolean(original.enabled) !== Boolean(app.enabled)) {
        changes.push({
          label: t.labels.presenceToggle,
          oldValue: original.enabled ? staged.valueEnabled : staged.valueDisabled,
          newValue: app.enabled ? staged.valueEnabled : staged.valueDisabled,
        })
      }
      if ((original.activityType ?? 'global') !== (app.activityType ?? 'global')) {
        changes.push({
          label: t.labels.activityType,
          oldValue: activityTypeLabel(original.activityType),
          newValue: activityTypeLabel(app.activityType),
        })
      }
      if ((original.activityStatus ?? 'global') !== (app.activityStatus ?? 'global')) {
        changes.push({
          label: t.labels.activityStatus,
          oldValue: activityStatusLabel(original.activityStatus),
          newValue: activityStatusLabel(app.activityStatus),
        })
      }
      if ((original.platform || 'Android') !== (app.platform || 'Android')) {
        changes.push({
          label: t.labels.platformType,
          oldValue: original.platform || 'Android',
          newValue: app.platform || 'Android',
        })
      }
      if (changes.length > 0) entries.push({ app, changes })
    }
    return entries
  }, [stagedApps, apps, t])

  const stagedChangeCount = stagedChangeEntries.length
  const hasStagedChanges = stagedChangeCount > 0

  const subtitle = isBatchMode
    ? t.subPages.application.catalogue.batchModeSubtitle.replace('{n}', String(stagedChangeCount))
    : t.subPages.application.catalogue.subtitle.replace('{apps}', String(apps.length)).replace('{enabled}', String(enabledCount))

  // Single app toggle
  const toggleApp = (packageName: string) => {
    setApps(prev =>
      prev.map(app => (app.packageName === packageName ? { ...app, enabled: !app.enabled } : app))
    )
  }

  const saveCustomizedApp = (profile: AppProfile) => {
    setApps(prev =>
      prev.map(app => (app.packageName === profile.packageName ? profile : app))
    )
    setCustomizingApp(null)
  }

  // Batch Selection
  const toggleSelectApp = (pkg: string) => {
    setSelectedPackages(prev => {
      const next = new Set(prev)
      if (next.has(pkg)) next.delete(pkg)
      else next.add(pkg)
      return next
    })
  }

  const applyBatchConfig = (config: BulkConfig) => {
    setStagedApps(prev =>
      (prev ?? apps).map(app => {
        if (!selectedPackages.has(app.packageName)) return app
        return {
          ...app,
          enabled: config.enabled === 'keep' ? app.enabled : config.enabled,
          activityType: config.activityType === 'keep' ? app.activityType : config.activityType,
          activityStatus: config.activityStatus === 'keep' ? app.activityStatus : config.activityStatus,
          platform: config.platform === 'keep' ? app.platform : config.platform,
        }
      })
    )
    setIsBatchModalOpen(false)
  }

  const unstageApp = (packageName: string) => {
    setStagedApps(prev => {
      if (!prev) return prev
      const original = apps.find(app => app.packageName === packageName)
      if (!original) return prev
      return prev.map(app => (app.packageName === packageName ? original : app))
    })
  }

  const unstageAll = () => {
    setStagedApps(null)
    setIsStagedChangesModalOpen(false)
  }

  // Selection options (batch mode)
  const selectionPool = selectionAffectedByFilters ? filteredApps : displayedApps

  const selectAllApps = () => {
    setSelectedPackages(new Set(selectionPool.map(app => app.packageName)))
  }

  const deselectAllApps = () => {
    setSelectedPackages(new Set())
  }

  const selectInvertedApps = () => {
    setSelectedPackages(prev => {
      const next = new Set(prev)
      for (const app of selectionPool) {
        if (next.has(app.packageName)) next.delete(app.packageName)
        else next.add(app.packageName)
      }
      return next
    })
  }

  const handleExitBatchMode = () => {
    if (hasStagedChanges) {
      setIsDiscardConfirmOpen(true)
    } else {
      setIsBatchMode(false)
      setSelectedPackages(new Set())
    }
  }

  const handleBack = () => {
    if (isBatchMode) {
      handleExitBatchMode()
    } else {
      onBack()
    }
  }

  // Let the active modal own Android's back gesture. The catalogue handler
  // otherwise sits later in the handler stack and navigates away first.
  useBackHandler(
    handleBack,
    !customizingApp && !isBatchModalOpen && !isBatchConfirmOpen && !isDiscardConfirmOpen &&
      !isStagedChangesModalOpen && !isSelectionModalOpen
  )

  const confirmApplyAll = () => {
    if (stagedApps) setApps(stagedApps)
    setStagedApps(null)
    setIsBatchConfirmOpen(false)
    setIsBatchMode(false)
    setSelectedPackages(new Set())
  }

  const discardBatch = () => {
    setIsDiscardConfirmOpen(false)
    setIsBatchMode(false)
    setSelectedPackages(new Set())
    setStagedApps(null)
  }

  const clearFilters = () => {
    setFilterEnabledState('all')
    setFilterActivityType('all')
    setFilterActivityStatus('all')
    setFilterPlatform('all')
  }

  return (
    <div
      className="h-screen w-screen flex flex-col justify-between overflow-hidden select-none"
      style={{
        backgroundColor: 'var(--color-bg-base)',
        color: 'var(--color-text-base)',
      }}
    >
      <CatalogueHeader
        isBatchMode={isBatchMode}
        hasStagedChanges={hasStagedChanges}
        subtitle={subtitle}
        onBack={handleBack}
        onOpenBatch={() => {
          setIsBatchMode(true)
          setSelectedPackages(new Set())
        }}
        onOpenStaged={() => setIsStagedChangesModalOpen(true)}
      />

      {/* ======================================================== */}
      {/* BODY: Sticky Search/Filter Bar + Scrollable Apps List */}
      {/* ======================================================== */}
      <div className="flex-1 overflow-y-auto overscroll-y-contain relative flex flex-col">
        {/* Sticky Header Container: Search Bar + Filter Options (Sticky together) */}
        <div
          className="sticky top-0 z-20 border-b backdrop-blur-md shadow-xs transition-colors"
          style={{
            backgroundColor: 'var(--color-bg-surface)',
            borderColor: 'var(--color-border)',
          }}
        >
          {/* Search & Filter Trigger Row */}
          <div className="px-4 py-2.5 flex items-center gap-2">
            <div
              className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs"
              style={{
                backgroundColor: 'var(--color-bg-elevated)',
                borderColor: 'var(--color-border)',
              }}
            >
              <Search className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--color-text-muted)' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={t.subPages.application.catalogue.search}
                className="w-full bg-transparent border-0 focus:outline-hidden text-xs"
                style={{ color: 'var(--color-text-base)' }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="text-[var(--color-text-muted)] hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Button */}
            <button
              type="button"
              onClick={() => setFilterActive(prev => !prev)}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                hasActiveFilters ? 'border-[var(--color-accent)]' : ''
              }`}
              style={{
                backgroundColor:
                  hasActiveFilters
                    ? 'var(--color-accent-subtle)'
                    : 'var(--color-bg-elevated)',
                borderColor:
                  hasActiveFilters
                    ? 'var(--color-accent)'
                    : 'var(--color-border)',
                color:
                  hasActiveFilters
                    ? 'var(--color-accent)'
                    : 'var(--color-text-muted)',
              }}
              title={t.subPages.application.catalogue.buttons.filter}
              aria-label={t.subPages.application.catalogue.buttons.filter}
            >
              <Filter className="w-4 h-4" />
            </button>

            {/* Clear Filters Button (Only shown when filter active) */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="p-2 rounded-xl border transition-all cursor-pointer text-red-400"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.1)',
                  borderColor: 'rgba(239, 68, 68, 0.25)',
                }}
                title={t.subPages.application.catalogue.buttons.clearFilters}
                aria-label={t.subPages.application.catalogue.buttons.clearFilters}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filter Drawer - Inside sticky container so it stays pinned */}
          {filterActive && (
            <FilterDrawer
              enabledState={filterEnabledState}
              activityType={filterActivityType}
              activityStatus={filterActivityStatus}
              platform={filterPlatform}
              onEnabledStateChange={setFilterEnabledState}
              onActivityTypeChange={setFilterActivityType}
              onActivityStatusChange={setFilterActivityStatus}
              onPlatformChange={setFilterPlatform}
              onClose={() => setFilterActive(false)}
            />
          )}
        </div>

        {/* Scrollable Apps List */}
        <div className="max-w-xl w-full mx-auto p-4 space-y-2 pb-24">
          {appLoadError && (
            <div
              className="rounded-xl border px-3 py-2 text-[11px]"
              style={{
                backgroundColor: 'var(--color-bg-surface)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text-muted)',
              }}
            >
              {appLoadError}
            </div>
          )}
          {isLoadingApps ? (
            <div className="p-8 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {t.subPages.application.catalogue.loading}
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="p-8 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>
              {apps.length === 0
                ? 'No installed apps are available to configure.'
                : 'No applications match your search or filter.'}
            </div>
          ) : (
            filteredApps.map(app => (
              <AppRow
                key={app.packageName}
                app={app}
                icon={appIcons[app.packageName] ?? null}
                isBatchMode={isBatchMode}
                isSelected={selectedPackages.has(app.packageName)}
                onToggleSelect={toggleSelectApp}
                onCustomize={setCustomizingApp}
                onToggleEnabled={toggleApp}
              />
            ))
          )}
        </div>

        {/* ======================================================== */}
        {/* VERTICALLY STACKED FABs ON BOTTOM-RIGHT (BATCH MODE) */}
        {/* ======================================================== */}
        {isBatchMode && (
          <BatchFabStack
            selectedCount={selectedPackages.size}
            hasStagedChanges={hasStagedChanges}
            onBulkConfigure={() => setIsBatchModalOpen(true)}
            onSelectionOptions={() => setIsSelectionModalOpen(true)}
            onExit={handleExitBatchMode}
            onApply={() => setIsBatchConfirmOpen(true)}
          />
        )}
      </div>

      {/* ======================================================== */}
      {/* MODALS */}
      {/* ======================================================== */}
      {customizingApp && (
        <CustomizeModal
          key={customizingApp.packageName}
          app={customizingApp}
          appIcons={appIcons}
          apiKey={settings.customImgbbKey}
          onClose={() => setCustomizingApp(null)}
          onSave={saveCustomizedApp}
        />
      )}

      <BulkConfigureModal
        open={isBatchModalOpen}
        selectedCount={selectedPackages.size}
        onClose={() => setIsBatchModalOpen(false)}
        onApply={applyBatchConfig}
      />

      <ApplyConfirmModal
        open={isBatchConfirmOpen}
        count={stagedChangeCount}
        onClose={() => setIsBatchConfirmOpen(false)}
        onConfirm={confirmApplyAll}
      />

      <DiscardConfirmModal
        open={isDiscardConfirmOpen}
        onClose={() => setIsDiscardConfirmOpen(false)}
        onDiscard={discardBatch}
      />

      <StagedChangesModal
        open={isStagedChangesModalOpen}
        entries={stagedChangeEntries}
        hasStagedChanges={hasStagedChanges}
        appIcons={appIcons}
        onClose={() => setIsStagedChangesModalOpen(false)}
        onUnstage={unstageApp}
        onUnstageAll={unstageAll}
      />

      <SelectionOptionsModal
        open={isSelectionModalOpen}
        affectedByFilters={selectionAffectedByFilters}
        onAffectedByFiltersChange={setSelectionAffectedByFilters}
        onSelectAll={selectAllApps}
        onDeselectAll={deselectAllApps}
        onInvert={selectInvertedApps}
        onClose={() => setIsSelectionModalOpen(false)}
      />
    </div>
  )
}