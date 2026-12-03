import type { AppProfile } from '../../types'
import type { InstalledApp } from './ac.shared'

const INSTALLED_APPS_CACHE_KEY = 'kd_installed_apps_cache'

export function loadSavedProfiles(): AppProfile[] {
  try {
    const saved = localStorage.getItem('kd_app_profiles')
    const parsed: unknown = saved ? JSON.parse(saved) : []
    if (!Array.isArray(parsed)) return []
    return (parsed as AppProfile[]).map(profile => Number(profile.activityType) === 1
      ? { ...profile, activityType: 'global', activityStatus: 'streaming' }
      : profile)
  } catch {
    return []
  }
}

export function loadInstalledAppsCache(): InstalledApp[] {
  try {
    const cached = localStorage.getItem(INSTALLED_APPS_CACHE_KEY)
    const parsed: unknown = cached ? JSON.parse(cached) : []
    return Array.isArray(parsed) ? parsed as InstalledApp[] : []
  } catch {
    return []
  }
}

export function profilesForInstalledApps(installedApps: InstalledApp[], savedProfiles: AppProfile[]): AppProfile[] {
  const savedByPackage = new Map(savedProfiles.map(profile => [profile.packageName, profile]))
  return installedApps.map(installed => {
    const saved = savedByPackage.get(installed.packageName)
    return saved
      ? { ...saved, systemLabel: installed.systemLabel }
      : {
          packageName: installed.packageName,
          systemLabel: installed.systemLabel,
          projectedName: installed.systemLabel,
          activityType: 'global',
          activityStatus: 'global',
          enabled: false,
        }
  })
}