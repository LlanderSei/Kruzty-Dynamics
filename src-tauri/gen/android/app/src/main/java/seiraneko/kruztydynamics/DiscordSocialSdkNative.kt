package seiraneko.kruztydynamics

internal object DiscordSocialSdkNative {
  init {
    System.loadLibrary("discord_social_bridge")
  }

  external fun initialize(applicationId: Long)
  external fun connectAccount(accountId: String, accessToken: String)
  external fun updatePresence(
    accountId: String,
    name: String,
    details: String,
    state: String,
    largeImage: String,
    largeText: String,
    smallImage: String,
    smallText: String,
    activityType: Int,
    supportedPlatform: String,
    startTimestamp: Long,
    endTimestamp: Long,
    buttons: Array<String>,
    statusDisplay: Int,
  )
  external fun setOnlineStatus(accountId: String, status: Int)
  external fun clearPresence(accountId: String)
  external fun clearAllPresence()
  external fun disconnectAccount(accountId: String)
  external fun disconnect()
}