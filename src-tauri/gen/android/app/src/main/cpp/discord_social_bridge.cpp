#include <jni.h>
#include <android/log.h>
#define DISCORDPP_IMPLEMENTATION
#include <discordpp.h>
#include <algorithm>
#include <atomic>
#include <chrono>
#include <map>
#include <memory>
#include <mutex>
#include <optional>
#include <regex>
#include <string>
#include <thread>

namespace {
constexpr const char* kTag = "KruztyDynamicsSDK";
std::mutex gMutex;
uint64_t gApplicationId = 0;
JavaVM* gJavaVm = nullptr;
jclass gMainActivityClass = nullptr;
jmethodID gDispatchSdkLog = nullptr;
std::thread gCallbackThread;
std::atomic<bool> gCallbacksRunning{false};

struct ClientState {
  std::unique_ptr<discordpp::Client> client;
  std::atomic<bool> ready{false};
  discordpp::Activity pendingActivity{};
  bool hasPendingActivity = false;
  std::optional<discordpp::StatusType> pendingOnlineStatus;
};

std::map<std::string, std::unique_ptr<ClientState>> gClients;

std::string safeError(std::string error);

void emitDiagnostic(const char* level, const std::string& message) {
  const int priority = std::string(level) == "error" ? ANDROID_LOG_ERROR :
    std::string(level) == "warn" ? ANDROID_LOG_WARN : ANDROID_LOG_INFO;
  __android_log_write(priority, kTag, message.c_str());
  if (gJavaVm == nullptr) return;
  JNIEnv* env = nullptr;
  bool attached = false;
  const jint status = gJavaVm->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6);
  if (status == JNI_EDETACHED) {
    if (gJavaVm->AttachCurrentThread(&env, nullptr) != JNI_OK) return;
    attached = true;
  } else if (status != JNI_OK) {
    return;
  }
  if (gMainActivityClass != nullptr && gDispatchSdkLog != nullptr) {
    jstring javaLevel = env->NewStringUTF(level);
    jstring javaMessage = env->NewStringUTF(message.c_str());
    env->CallStaticVoidMethod(gMainActivityClass, gDispatchSdkLog, javaLevel, javaMessage);
    env->DeleteLocalRef(javaLevel);
    env->DeleteLocalRef(javaMessage);
  }
  if (env->ExceptionCheck()) env->ExceptionClear();
  if (attached) gJavaVm->DetachCurrentThread();
}

void setOnlineStatus(ClientState& state, const std::string& accountId, discordpp::StatusType status) {
  if (!state.client || !state.ready.load()) return;
  state.client->SetOnlineStatus(status, [accountId](discordpp::ClientResult result) {
    if (!result.Successful()) {
      const auto message = std::string("Online status update failed: account=") + accountId +
        " type=" + std::to_string(static_cast<int>(result.Type())) +
        " status=" + std::to_string(static_cast<int>(result.Status())) +
        " code=" + std::to_string(result.ErrorCode()) +
        " response=" + safeError(result.Error());
      emitDiagnostic("warn", message);
    } else {
      emitDiagnostic("info", "Discord SDK online status accepted: account=" + accountId +
        " status=" + std::to_string(static_cast<int>(result.Status())) + " response=" + safeError(result.ResponseBody()));
    }
  });
}

std::string safeError(std::string error) {
  static const std::regex tokenPattern(R"((Bearer\s+)?[A-Za-z0-9_-]{32,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{20,}|mfa\.[A-Za-z0-9_-]{50,})", std::regex::icase);
  static const std::regex keyPattern(R"(([?&](api_key|key|access_token|refresh_token)=)[^&#\s]+)", std::regex::icase);
  return std::regex_replace(std::regex_replace(error, tokenPattern, "[redacted]"), keyPattern, "$1[redacted]");
}

std::string toString(JNIEnv* env, jstring value) {
  if (value == nullptr) return {};
  const char* chars = env->GetStringUTFChars(value, nullptr);
  if (chars == nullptr) return {};
  std::string result(chars);
  env->ReleaseStringUTFChars(value, chars);
  return result;
}

void startCallbacks() {
  if (gCallbacksRunning.exchange(true)) return;
  emitDiagnostic("info", "Discord SDK callback pump started; polling interval=16ms");
  gCallbackThread = std::thread([] {
    while (gCallbacksRunning.load()) {
      discordpp::RunCallbacks();
      std::this_thread::sleep_for(std::chrono::milliseconds(16));
    }
  });
}

void updatePending(ClientState& state, const std::string& accountId) {
  if (!state.client || !state.ready.load()) return;
  if (state.pendingOnlineStatus.has_value()) {
    setOnlineStatus(state, accountId, *state.pendingOnlineStatus);
    state.pendingOnlineStatus.reset();
  }
  if (state.hasPendingActivity) {
    emitDiagnostic("info", "Discord SDK gateway ready; sending rich presence update for account=" + accountId);
    state.client->UpdateRichPresence(state.pendingActivity, [accountId](discordpp::ClientResult result) {
      if (!result.Successful()) {
        const auto message = std::string("Rich presence update failed: account=") + accountId +
          " type=" + std::to_string(static_cast<int>(result.Type())) +
          " status=" + std::to_string(static_cast<int>(result.Status())) +
          " code=" + std::to_string(result.ErrorCode()) +
          " retryable=" + (result.Retryable() ? "true" : "false") +
          " error=" + safeError(result.Error());
        emitDiagnostic("warn", message);
      } else {
        emitDiagnostic("info", "Discord SDK presence accepted: account=" + accountId +
          " status=" + std::to_string(static_cast<int>(result.Status())) + " response=" + safeError(result.ResponseBody()));
      }
    });
  }
}

ClientState& getOrCreateClient(const std::string& accountId) {
  auto it = gClients.find(accountId);
  if (it == gClients.end()) {
    auto state = std::make_unique<ClientState>();
    state->client = std::make_unique<discordpp::Client>();
    state->client->SetApplicationId(gApplicationId);
    // Capture accountId by value and look the state up under the mutex when the
    // callback fires. Never capture a raw ClientState pointer: clients are kept
    // alive for the whole process lifetime, but the map entry must be resolved
    // defensively in case the callback races with a disconnect.
    state->client->SetStatusChangedCallback([accountId](discordpp::Client::Status status, discordpp::Client::Error error, int32_t detail) {
      std::lock_guard<std::mutex> callbackLock(gMutex);
      auto stateIt = gClients.find(accountId);
      if (stateIt == gClients.end()) return;
      ClientState& state = *stateIt->second;
      state.ready.store(status == discordpp::Client::Status::Ready);
      emitDiagnostic("info", std::string("Discord SDK gateway state changed: account=") + accountId +
        " state=" + std::to_string(static_cast<int>(status)) + " ready=" + (state.ready.load() ? "true" : "false") +
        " error=" + std::to_string(static_cast<int>(error)) + " detail=" + std::to_string(detail));
      if (error != discordpp::Client::Error::None) {
        const auto message = std::string("Discord SDK status error: account=") + accountId +
          " error=" + std::to_string(static_cast<int>(error)) + " detail=" + std::to_string(detail);
        __android_log_write(ANDROID_LOG_WARN, kTag, message.c_str());
      }
      updatePending(state, accountId);
    });
    it = gClients.emplace(accountId, std::move(state)).first;
  }
  return *it->second;
}

}  // namespace

extern "C" JNIEXPORT jint JNICALL JNI_OnLoad(JavaVM* vm, void*) {
  gJavaVm = vm;
  JNIEnv* env = nullptr;
  if (vm->GetEnv(reinterpret_cast<void**>(&env), JNI_VERSION_1_6) == JNI_OK) {
    jclass localClass = env->FindClass("seiraneko/kruztydynamics/MainActivity");
    if (localClass != nullptr) {
      gMainActivityClass = static_cast<jclass>(env->NewGlobalRef(localClass));
      gDispatchSdkLog = env->GetStaticMethodID(gMainActivityClass, "dispatchSdkLog", "(Ljava/lang/String;Ljava/lang/String;)V");
      env->DeleteLocalRef(localClass);
    }
    if (env->ExceptionCheck()) env->ExceptionClear();
  }
  return JNI_VERSION_1_6;
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_initialize(JNIEnv*, jobject, jlong applicationId) {
  std::lock_guard<std::mutex> lock(gMutex);
  gApplicationId = static_cast<uint64_t>(applicationId);
  startCallbacks();
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_connectAccount(JNIEnv* env, jobject, jstring accountId, jstring accessToken) {
  const std::string id = toString(env, accountId);
  const std::string token = toString(env, accessToken);
  if (id.empty() || token.empty()) return;
  std::lock_guard<std::mutex> lock(gMutex);
  if (gApplicationId == 0) {
    emitDiagnostic("warn", "Discord SDK connect requested before initialize; ignoring account=" + id);
    return;
  }
  ClientState& state = getOrCreateClient(id);
  state.client->UpdateToken(discordpp::AuthorizationTokenType::Bearer, token, [id](discordpp::ClientResult result) {
    if (!result.Successful()) {
      const auto message = std::string("Discord authorization token rejected: account=") + id +
        " type=" + std::to_string(static_cast<int>(result.Type())) +
        " status=" + std::to_string(static_cast<int>(result.Status())) +
        " code=" + std::to_string(result.ErrorCode());
      __android_log_write(ANDROID_LOG_WARN, kTag, message.c_str());
      return;
    }
    std::lock_guard<std::mutex> callbackLock(gMutex);
    auto it = gClients.find(id);
    if (it != gClients.end() && it->second->client) it->second->client->Connect();
  });
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_updatePresence(
  JNIEnv* env, jobject, jstring accountId, jstring name, jstring details, jstring state,
  jstring largeImage, jstring largeText, jstring smallImage, jstring smallText,
  jint activityType, jstring supportedPlatform, jlong startTimestamp, jlong endTimestamp, jobjectArray buttonValues,
  jint statusDisplay) {
  const std::string id = toString(env, accountId);
  if (id.empty()) return;
  discordpp::Activity activity{};
  activity.SetType(static_cast<discordpp::ActivityTypes>(std::clamp(activityType, 0, 5)));
  const auto platform = toString(env, supportedPlatform);
  discordpp::ActivityGamePlatforms platformValue{};
  if (platform == "Android") platformValue = discordpp::ActivityGamePlatforms::Android;
  else if (platform == "PC") platformValue = discordpp::ActivityGamePlatforms::Desktop;
  else if (platform == "PlayStation") platformValue = discordpp::ActivityGamePlatforms::PS5;
  else if (platform == "Xbox") platformValue = discordpp::ActivityGamePlatforms::Xbox;
  if (platformValue != discordpp::ActivityGamePlatforms{}) activity.SetSupportedPlatforms(platformValue);
  const auto nameText = toString(env, name);
  const auto detailsText = toString(env, details);
  const auto stateText = toString(env, state);
  if (!nameText.empty()) activity.SetName(nameText);
  if (!detailsText.empty()) activity.SetDetails(detailsText);
  if (!stateText.empty()) activity.SetState(stateText);
  // Which field the short status line shows ("Listening to <this>"). The Social SDK always
  // names the activity after the Discord app, so without this the status line reads
  // "Listening to Kruzty Dynamics" rather than the song. 0 name, 1 state, 2 details; -1 leaves it unset.
  if (statusDisplay == 2 && !detailsText.empty())
    activity.SetStatusDisplayType(discordpp::StatusDisplayTypes::Details);
  else if (statusDisplay == 1 && !stateText.empty())
    activity.SetStatusDisplayType(discordpp::StatusDisplayTypes::State);
  else if (statusDisplay == 0)
    activity.SetStatusDisplayType(discordpp::StatusDisplayTypes::Name);

  discordpp::ActivityAssets assets{};
  const auto large = toString(env, largeImage);
  const auto largeTip = toString(env, largeText);
  const auto small = toString(env, smallImage);
  const auto smallTip = toString(env, smallText);
  if (!large.empty()) assets.SetLargeImage(large);
  if (!largeTip.empty()) assets.SetLargeText(largeTip);
  if (!small.empty()) assets.SetSmallImage(small);
  if (!smallTip.empty()) assets.SetSmallText(smallTip);
  if (!large.empty() || !largeTip.empty() || !small.empty() || !smallTip.empty()) activity.SetAssets(assets);

  if (startTimestamp > 0 || endTimestamp > 0) {
    discordpp::ActivityTimestamps timestamps{};
    if (startTimestamp > 0) timestamps.SetStart(static_cast<uint64_t>(startTimestamp));
    if (endTimestamp > 0) timestamps.SetEnd(static_cast<uint64_t>(endTimestamp));
    activity.SetTimestamps(timestamps);
  }
  if (buttonValues != nullptr) {
    const jsize count = std::min<jsize>(env->GetArrayLength(buttonValues), 2);
    for (jsize index = 0; index < count; ++index) {
      auto value = static_cast<jstring>(env->GetObjectArrayElement(buttonValues, index));
      const auto serialized = toString(env, value);
      env->DeleteLocalRef(value);
      const auto separator = serialized.find('\n');
      if (separator == std::string::npos) continue;
      discordpp::ActivityButton button{};
      button.SetLabel(serialized.substr(0, separator));
      button.SetUrl(serialized.substr(separator + 1));
      activity.AddButton(button);
    }
  }

  std::lock_guard<std::mutex> lock(gMutex);
  ClientState& clientState = getOrCreateClient(id);
  clientState.pendingActivity = std::move(activity);
  clientState.hasPendingActivity = true;
  updatePending(clientState, id);
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_setOnlineStatus(JNIEnv* env, jobject, jstring accountId, jint status) {
  const std::string id = toString(env, accountId);
  if (id.empty()) return;
  std::lock_guard<std::mutex> lock(gMutex);
  ClientState& clientState = getOrCreateClient(id);
  clientState.pendingOnlineStatus = static_cast<discordpp::StatusType>(std::clamp(status, 0, 6));
  updatePending(clientState, id);
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_clearPresence(JNIEnv* env, jobject, jstring accountId) {
  const std::string id = toString(env, accountId);
  std::lock_guard<std::mutex> lock(gMutex);
  auto it = gClients.find(id);
  if (it == gClients.end()) return;
  ClientState& clientState = *it->second;
  clientState.hasPendingActivity = false;
  if (clientState.client && clientState.ready.load()) clientState.client->ClearRichPresence();
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_clearAllPresence(JNIEnv*, jobject) {
  std::lock_guard<std::mutex> lock(gMutex);
  for (auto& [id, state] : gClients) {
    state->hasPendingActivity = false;
    if (state->client && state->ready.load()) state->client->ClearRichPresence();
  }
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_disconnectAccount(JNIEnv* env, jobject, jstring accountId) {
  const std::string id = toString(env, accountId);
  std::lock_guard<std::mutex> lock(gMutex);
  auto it = gClients.find(id);
  if (it == gClients.end()) return;
  // Keep the client (and its callback registration) alive for the process
  // lifetime: destroying it while the SDK callback pump may still invoke the
  // status callback is a use-after-free. Disconnect + clear is enough; a later
  // connectAccount reuses the same client with a fresh token.
  it->second->hasPendingActivity = false;
  it->second->ready.store(false);
  if (it->second->client) {
    it->second->client->ClearRichPresence();
    it->second->client->Disconnect();
  }
  emitDiagnostic("info", "Discord SDK account disconnected: account=" + id);
}

extern "C" JNIEXPORT void JNICALL
Java_seiraneko_kruztydynamics_DiscordSocialSdkNative_disconnect(JNIEnv*, jobject) {
  std::lock_guard<std::mutex> lock(gMutex);
  for (auto& [id, state] : gClients) {
    state->hasPendingActivity = false;
    state->ready.store(false);
    if (state->client) {
      state->client->ClearRichPresence();
      state->client->Disconnect();
    }
  }
}