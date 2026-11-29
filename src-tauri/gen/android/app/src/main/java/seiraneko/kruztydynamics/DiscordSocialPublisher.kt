package seiraneko.kruztydynamics

import android.content.Context
import android.util.Log
import org.json.JSONObject
import java.util.concurrent.Executors

internal object DiscordSocialPublisher {
  private const val TAG = "KruztyDynamicsPresence"
  private val es = Executors.newSingleThreadExecutor()
  private val connectedTokens = mutableMapOf<String, String>()

  fun publish(context: Context, config: JSONObject, state: JSONObject) {
    val appContext = context.applicationContext
    es.execute {
      try {
        val accountIds = presenceAccountIds(config)
        if (accountIds.isEmpty()) {
          disconnectStaleAccounts(emptyList())
          return@execute
        }
        for (accountId in accountIds) {
          val token = DiscordSocialAuth.getFreshAccessToken(appContext, accountId)
          if (token.isNullOrBlank()) {
            log("warn", "Selected Discord account has no valid Social SDK authorization: account=$accountId")
            continue
          }
          if (connectedTokens[accountId] != token) {
            log("info", "Discord SDK connection requested: accountId=$accountId token=Bearer [REDACTED]")
            runCatching { DiscordSocialSdkNative.clearPresence(accountId) }
            DiscordSocialSdkNative.initialize(DiscordSocialAuth.APPLICATION_ID.toLong())
            DiscordSocialSdkNative.connectAccount(accountId, token)
            connectedTokens[accountId] = token
          }
          publishForAccount(appContext, config, state, accountId)
        }
        disconnectStaleAccounts(accountIds)
      } catch (e: Exception) {
        Log.e(TAG, "Failed to publish rich presence", e)
        log("error", "Failed to publish rich presence: ${e.javaClass.simpleName}")
      }
    }
  }

  private fun presenceAccountIds(config: JSONObject): List<String> {
    val array = config.optJSONArray("activeAccountIds")
    if (array != null) {
      return (0 until array.length()).mapNotNull { array.optString(it).takeIf(String::isNotBlank) }
    }
    return listOfNotNull(config.optString("activeAccountId").takeIf(String::isNotBlank))
  }

  private fun disconnectStaleAccounts(keep: List<String>) {
    val stale = connectedTokens.keys - keep.toSet()
    for (accountId in stale) {
      runCatching { DiscordSocialSdkNative.disconnectAccount(accountId) }
      connectedTokens.remove(accountId)
      log("info", "Discord SDK account disconnected: accountId=$accountId")
    }
  }

  private fun publishForAccount(context: Context, config: JSONObject, state: JSONObject, accountId: String) {
    val appSettings = config.optJSONObject("appSettings") ?: JSONObject()
    val status = state.optString("discordStatus")
      .ifBlank { appSettings.optString("globalActivityStatus", "online") }
    val statusCode = when (status.lowercase()) {
      "online" -> 0
      "offline" -> 1
      "idle" -> 3
      "dnd" -> 4
      "invisible" -> 5
      "streaming" -> 6
      else -> -1
    }
    if (statusCode >= 0) {
      log("info", "Discord online status send: account=$accountId value=$status sdkCode=$statusCode")
      DiscordSocialSdkNative.setOnlineStatus(accountId, statusCode)
    }

    if (!state.optBoolean("active", true) || state.optString("domain") == "idle") {
      DiscordSocialSdkNative.clearPresence(accountId)
      log("info", "Discord presence cleared: account=$accountId")
      return
    }

    val domain = state.optString("domain")
    val activityType = when (domain) {
      "media" -> if (state.optString("mediaType") == "video") 3 else 2
      else -> state.optInt("activityType", 0)
    }
    // Discord activity timestamps are in SECONDS since epoch. While media is
    // playing, anchor the start to the track position so the duration bar and
    // countdown show the real track time; otherwise use the service timestamp.
    val mediaDuration = state.optLong("mediaDurationMs", 0L)
    val mediaPosition = state.optLong("mediaPositionMs", 0L)
    val isPlaying = state.optString("domain") == "media" && state.optString("playbackState") == "Playing"
    val mediaStartedAt = System.currentTimeMillis() - mediaPosition.coerceAtLeast(0L)
    val start = if (isPlaying) mediaStartedAt / 1000L else state.optLong("sessionStartedAt", 0L) / 1000L
    val end = if (isPlaying && mediaDuration > 0L) (mediaStartedAt + mediaDuration) / 1000L else 0L
    val platform = state.optString("platform").ifBlank { "Android" }
    val assetTooltip = state.optString("bigText")
    val smallImage = state.optString("smallImage")
    val smallText = state.optString("smallText")
    val largeImage = state.optString("iconUrl")
    val buttons = state.optJSONArray("buttons")
    val buttonValues = Array(minOf(buttons?.length() ?: 0, 2)) { index ->
      val button = buttons?.optJSONObject(index)
      "${button?.optString("label").orEmpty()}\n${button?.optString("url").orEmpty()}"
    }

    DiscordSocialSdkNative.updatePresence(
      accountId,
      state.optString("title"),
      state.optString("details"),
      state.optString("state"),
      largeImage,
      assetTooltip,
      smallImage,
      smallText,
      activityType,
      platform,
      start,
      end,
      buttonValues,
    )
    log(
      "info",
      "Discord presence send: account=$accountId domain=$domain activityType=$activityType platform=$platform header='${state.optString("title")}' title='${state.optString("details")}' state='${state.optString("state")}' assetTooltip='$assetTooltip' imageConfigured=${largeImage.isNotBlank()} buttons=${buttonValues.size}"
    )
  }

  fun stop() {
    es.execute {
      runCatching { DiscordSocialSdkNative.disconnect() }
      connectedTokens.clear()
    }
  }

  private fun log(level: String, message: String) {
    when (level) {
      "error" -> Log.e(TAG, message)
      "warn" -> Log.w(TAG, message)
      else -> Log.i(TAG, message)
    }
    MainActivity.dispatchSdkLog(level, message)
  }
}