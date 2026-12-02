export type ActivityType = 0 | 2 | 3 | 5 // 0: Playing, 2: Listening, 3: Watching, 5: Competing
export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline' | 'invisible' | 'streaming'
export type AppActivityTypeSelection = ActivityType | 'global'
export type AppStatusSelection = DiscordStatus | 'global'
export type MediaType = 'music' | 'video' | 'audio' | 'unknown'
export type PlaybackState = 'playing' | 'paused' | 'stopped' | 'buffering' | 'none'

export interface ActivityTimestamps {
  start?: number
  end?: number
}

export interface ActivityAssets {
  large_image?: string
  large_text?: string
  small_image?: string
  small_text?: string
}

export interface ActivityButton {
  label: string
  url: string
}

export interface DiscordActivity {
  name: string
  type: ActivityType
  details?: string
  state?: string
  timestamps?: ActivityTimestamps
  assets?: ActivityAssets
  buttons?: ActivityButton[]
}

export interface DiscordAccount {
  id: string
  username: string
  displayName: string
  avatarUrl?: string
  token?: string
  socialSdkLinked?: boolean
  isActive: boolean
}

export type OutsideAppBehavior = 'freeze' | 'custom' | 'drop'
export type AppTimestampMode = 'persistent' | 'reset' | 'custom'
export type PriorityMode = 'priority-media' | 'switches-between'
export type MediaDetectionScope = 'all' | 'enabled-only'

export type MediaActivityTypeMode = 'auto-adaptive' | 'app-profile-override' | 'per-app' // auto-adaptive: 2 (Listening) for music/audio, 3 (Watching) for video; per-app: typeOverrideApps follow their profile, typeCyclingApps alternate 2<->3 every 5s
export type PausedMediaResolution = 'show-paused' | 'fallback-app' | 'hide-status'
export type ShortStatusDisplay = 'name' | 'state' | 'details' // what the short status line shows while media plays

export interface CustomFallbackConfig {
  name: string
  details?: string
  state?: string
  largeImage?: string
  largeText?: string
  smallText?: string
  smallImage?: string
  bigText?: string
  bigImage?: string
}

export interface AppFieldTemplates {
  title: string
  details: string
  state: string
  smallText?: string
  smallImage?: string
  bigText?: string
  bigImage?: string
}

export interface MediaFieldTemplates {
  title: string
  details: string
  state: string
  smallText?: string
  smallImage?: string
  bigText?: string
  bigImage?: string
  customButtonsEnabled?: boolean
  button1Label?: string
  button1Url?: string
  button2Label?: string
  button2Url?: string
}

export interface NotificationProjectionTemplates {
  appTitle: string
  appSubtitle: string
  mediaTitle: string
  mediaSubtitle: string
}

export interface DynamicsConfig {
  enabled: boolean
  priorityMode: PriorityMode
  mediaScope: MediaDetectionScope
  mediaActivityTypeMode: MediaActivityTypeMode
  mediaTimeRemaining?: boolean
  pausedMediaResolution?: PausedMediaResolution
  outsideBehavior: OutsideAppBehavior
  customFallback?: CustomFallbackConfig
  timestampMode: AppTimestampMode
  customTimestampOffset?: number
  appFields: AppFieldTemplates
  mediaFields: MediaFieldTemplates
  notificationFields: NotificationProjectionTemplates
}

export interface AppProfile {
  packageName: string
  systemLabel: string
  projectedName: string
  iconOverride?: string
  customDetailsEnabled?: boolean
  customDetails?: string
  customState?: string
  customSmallEnabled?: boolean
  customSmallText?: string
  customSmallUrl?: string
  activityType: AppActivityTypeSelection
  activityStatus?: AppStatusSelection
  platform?: string
  buttons?: ActivityButton[]
  enabled: boolean
  isMediaApp?: boolean
}

export interface PermissionState {
  usageStats: boolean
  notificationListener: boolean // Special App Access > Notification Access
  postNotifications: boolean // Runtime notification permission (Android 13+)
  batteryOptimizationsIgnored: boolean
}

export interface ThemeConfig {
  mode: 'light' | 'dark' | 'amoled'
  customAccentColor: string
}

export interface AssetCacheEntry {
  hash: string // SHA-256 of icon/art binary bytes
  sourceType: 'app_icon' | 'media_art' | 'custom_icon'
  remoteUrl: string // Uploaded ImgBB URL
  uploadedAt: number
}

export interface DynamicsStatus {
  active: boolean
  currentAccount?: DiscordAccount
  currentActivity?: DiscordActivity
  activeDomain: 'media' | 'app' | 'custom-fallback' | 'idle'
  detectedPackage?: string
  mediaPlaying?: boolean
  mediaType?: MediaType
  mediaDescription?: string
}
