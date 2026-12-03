export interface InstalledApp {
  packageName: string
  systemLabel: string
  iconBase64?: string
}

export const PLATFORM_OPTIONS = ['Android', 'PC', 'PlayStation', 'Xbox', 'Nintendo Switch']