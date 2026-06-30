<template>
  <div class="ai-assistant-page">
    <el-row :gutter="16" class="page-row">
      <el-col :xs="24" :lg="9" class="page-col">
        <div class="left-panel">
          <div class="left-scroll">
            <el-card shadow="hover" class="hero-card">
              <div class="hero-top">
                <div class="hero-text">
                  <div class="hero-title">
                    {{ $t("msg.aiAssistant.title") }}
                  </div>
                  <div class="hero-subtitle">
                    {{ $t("msg.aiAssistant.subtitle") }}
                  </div>
                </div>
                <el-tag type="success" effect="dark" class="user-tag">
                  {{
                    $t("msg.aiAssistant.userId", { id: currentUserId || "--" })
                  }}
                </el-tag>
              </div>

              <div class="hero-actions">
                <el-button
                  type="primary"
                  :loading="loadingData"
                  @click="loadDatabaseData"
                >
                  {{ $t("msg.aiAssistant.refreshLocalData") }}
                </el-button>
                <el-button plain :loading="sending" @click="analyzeCurrentData">
                  {{ $t("msg.aiAssistant.analyzeCurrentData") }}
                </el-button>
              </div>

              <el-alert
                v-if="dbError"
                type="warning"
                :closable="false"
                class="top-alert"
                :title="dbError"
              />
            </el-card>

            <el-row :gutter="12" class="summary-grid">
              <el-col :span="12">
                <el-card shadow="hover" class="summary-card vital">
                  <div class="summary-label">
                    {{ $t("msg.aiAssistant.latestHeartRate") }}
                  </div>
                  <div class="summary-value">
                    {{ dashboard.latestHeartRate }}
                  </div>
                  <div class="summary-desc">
                    {{ dashboard.latestHeartRateNote }}
                  </div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card warning">
                  <div class="summary-label">
                    {{ $t("msg.aiAssistant.unreadAlerts") }}
                  </div>
                  <div class="summary-value">{{ dashboard.unreadAlerts }}</div>
                  <div class="summary-desc">
                    {{ $t("msg.aiAssistant.fromNodeAlert") }}
                  </div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card schedule">
                  <div class="summary-label">
                    {{ $t("msg.aiAssistant.todayTodos") }}
                  </div>
                  <div class="summary-value">{{ dashboard.todayTodos }}</div>
                  <div class="summary-desc">
                    {{ $t("msg.aiAssistant.fromNodeSchedule") }}
                  </div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card context">
                  <div class="summary-label">
                    {{ $t("msg.aiAssistant.localDbOverview") }}
                  </div>
                  <div class="summary-value">
                    {{
                      dashboard.scheduleList.length + dashboard.alertList.length
                    }}
                  </div>
                  <div class="summary-desc">
                    {{ $t("msg.aiAssistant.nodeLocal") }}
                  </div>
                </el-card>
              </el-col>
            </el-row>

            <el-card shadow="hover" class="section-card">
              <template #header>
                <div class="section-header">
                  <span>{{ $t("msg.aiAssistant.localDbOverview") }}</span>
                  <el-tag size="small" effect="plain">
                    {{ $t("msg.aiAssistant.nodeLocal") }}
                  </el-tag>
                </div>
              </template>

              <div class="context-block">
                <div class="context-title">
                  {{ $t("msg.aiAssistant.vitalData") }}
                </div>
                <el-descriptions
                  :column="2"
                  border
                  size="small"
                  class="compact-descriptions"
                >
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.heartRate')"
                  >
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.heartRate,
                        "次/分",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.bloodPressure')"
                  >
                    {{ bloodPressureText }}
                  </el-descriptions-item>
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.bloodOxygen')"
                  >
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.bloodOxygen,
                        "%",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.bodyTemperature')"
                  >
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.bodyTemperature,
                        "℃",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.recordTime')"
                    :span="2"
                  >
                    {{ dashboard.latestVitalRecord?.recordTime || "--" }}
                  </el-descriptions-item>
                  <el-descriptions-item
                    :label="$t('msg.aiAssistant.note')"
                    :span="2"
                  >
                    {{ dashboard.latestVitalRecord?.note || "--" }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>

              <div class="context-block">
                <div class="context-title">
                  {{ $t("msg.aiAssistant.recentSchedules") }}
                </div>
                <el-empty
                  v-if="!dashboard.scheduleList.length"
                  :image-size="48"
                  :description="$t('msg.aiAssistant.noSchedule')"
                />
                <div v-else class="schedule-list">
                  <div
                    v-for="item in dashboard.scheduleList.slice(0, 3)"
                    :key="item.id"
                    class="schedule-item"
                  >
                    <div class="schedule-title">
                      {{
                        item.title ||
                        item.name ||
                        $t("msg.aiAssistant.unnamedSchedule")
                      }}
                    </div>
                    <div class="schedule-meta">
                      {{
                        item.startTime || item.date || item.scheduleDate || "--"
                      }}
                      <span v-if="item.status"> · {{ item.status }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="context-block">
                <div class="context-title">
                  {{ $t("msg.aiAssistant.unreadAlerts") }}
                </div>
                <el-empty
                  v-if="!dashboard.alertList.length"
                  :image-size="48"
                  :description="$t('msg.aiAssistant.noRecord')"
                />
                <div v-else class="schedule-list">
                  <div
                    v-for="item in dashboard.alertList.slice(0, 3)"
                    :key="item.id"
                    class="schedule-item"
                  >
                    <div class="schedule-title">
                      {{ item.alertType || item.title || "Alert" }}
                    </div>
                    <div class="schedule-meta">
                      {{ item.message || item.content || "--" }}
                    </div>
                  </div>
                </div>
              </div>
            </el-card>

            <el-card shadow="hover" class="section-card">
              <template #header>
                <div class="section-header">
                  <span>{{ $t("msg.aiAssistant.quickPromptsTitle") }}</span>
                  <el-tag size="small" type="info" effect="plain">
                    {{ $t("msg.aiAssistant.clickToAsk") }}
                  </el-tag>
                </div>
              </template>

              <div class="quick-prompts">
                <el-button
                  v-for="prompt in quickPrompts"
                  :key="prompt"
                  class="prompt-btn"
                  plain
                  @click="askQuick(prompt)"
                >
                  {{ prompt }}
                </el-button>
              </div>
            </el-card>
          </div>
        </div>
      </el-col>

      <el-col :xs="24" :lg="15" class="page-col">
        <el-card shadow="hover" class="chat-card">
          <template #header>
            <div class="chat-header">
              <div class="chat-title">
                {{ $t("msg.aiAssistant.chatTitle") }}
              </div>
              <div class="lang-select">
                <LangSwitch effect="light" />
              </div>
              <div class="chat-tools">
                <el-radio-group v-model="chatMode" size="small">
                  <el-radio-button label="analysis">
                    {{ $t("msg.aiAssistant.modeAnalysis") }}
                  </el-radio-button>
                  <el-radio-button label="free">
                    {{ $t("msg.aiAssistant.modeFree") }}
                  </el-radio-button>
                </el-radio-group>
                <el-button text @click="clearMessages">
                  {{ $t("msg.aiAssistant.clearMessages") }}
                </el-button>
              </div>
            </div>
          </template>

          <div ref="messageContainerRef" class="message-container">
            <div v-if="!messages.length" class="empty-chat">
              <el-empty :description="$t('msg.aiAssistant.emptyChat')" />
            </div>

            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message-row"
              :class="msg.role"
            >
              <div class="avatar">
                {{
                  msg.role === "user"
                    ? $t("msg.aiAssistant.meShort")
                    : $t("msg.aiAssistant.aiShort")
                }}
              </div>

              <div class="bubble">
                <div class="bubble-meta">
                  <span class="role-name">
                    {{
                      msg.role === "user"
                        ? $t("msg.aiAssistant.meName")
                        : $t("msg.aiAssistant.aiName")
                    }}
                  </span>

                  <el-tag
                    v-if="msg.intent"
                    size="small"
                    effect="plain"
                    class="meta-tag"
                  >
                    {{ formatIntentLabel(msg.intent) }}
                  </el-tag>

                  <el-tag
                    v-if="msg.mode"
                    size="small"
                    :type="
                      msg.mode === 'deepseek'
                        ? 'success'
                        : msg.mode === 'fallback'
                          ? 'warning'
                          : 'info'
                    "
                    effect="plain"
                    class="meta-tag"
                  >
                    {{ formatModeLabel(msg.mode) }}
                  </el-tag>
                </div>

                <div class="bubble-content">{{ msg.content }}</div>

                <!-- <div v-if="msg.dataPreview" class="bubble-extra">
                  <div class="extra-title">
                    {{ $t("msg.aiAssistant.structuredResult") }}
                  </div>
                  <pre>{{ msg.dataPreview }}</pre>
                </div> -->
              </div>
            </div>
          </div>

          <div class="composer">
            <el-input
              v-model="inputText"
              type="textarea"
              :rows="3"
              resize="none"
              :placeholder="chatPlaceholder"
              @keydown.ctrl.enter.prevent="sendMessage"
            />
            <div class="composer-actions">
              <div class="hint">
                {{ $t("msg.aiAssistant.ctrlEnterSend") }}
              </div>
              <div class="right-actions">
                <el-button @click="fillRecommendedQuestion">
                  {{ $t("msg.aiAssistant.fillRecommendedQuestion") }}
                </el-button>
                <el-button
                  type="primary"
                  :loading="sending"
                  @click="sendMessage"
                >
                  {{ $t("msg.aiAssistant.send") }}
                </el-button>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import request from "@/api/request";
import { useAllDataStore } from "@/stores";
import { useI18n } from "vue-i18n";
import LangSwitch from "@/components/LangSwitch/index.vue";

const { t } = useI18n();
const store = useAllDataStore();
const currentUserId = computed(() => Number(store.state.userID || 1));

const loadingData = ref(false);
const sending = ref(false);
const dbError = ref("");
const messageContainerRef = ref(null);
const chatMode = ref("free");
const inputText = ref("");
const messages = ref([]);

const dashboard = reactive({
  latestHeartRate: "--",
  latestHeartRateNote: "",
  unreadAlerts: 0,
  todayTodos: 0,
  latestVitalRecord: null,
  alertList: [],
  scheduleList: [],
});

watch(chatMode, (val) => {
  console.log("[chatMode changed] =>", val);
});

const quickPrompts = computed(() =>
  chatMode.value === "analysis"
    ? [
        t("msg.aiAssistant.quickPromptAdvice"),
        t("msg.aiAssistant.quickPromptVitals"),
        t("msg.aiAssistant.quickPromptSummary"),
        t("msg.aiAssistant.quickPromptStress"),
      ]
    : [
        t("msg.aiAssistant.recommendedQuestionFree"),
        t("msg.aiAssistant.quickPromptFever"),
        t("msg.aiAssistant.quickPromptCold"),
        t("msg.aiAssistant.quickPromptRelax"),
      ],
);

const chatPlaceholder = computed(() =>
  chatMode.value === "analysis"
    ? t("msg.aiAssistant.analysisPlaceholder")
    : t("msg.aiAssistant.freePlaceholder"),
);

const localizedNoRecord = computed(() => t("msg.aiAssistant.noRecord"));

const bloodPressureText = computed(() => {
  const systolic = dashboard.latestVitalRecord?.bloodPressureSystolic;
  const diastolic = dashboard.latestVitalRecord?.bloodPressureDiastolic;
  if (systolic == null && diastolic == null) return "--";
  return `${systolic ?? "--"}/${diastolic ?? "--"} mmHg`;
});

function formatIntentLabel(intent) {
  const map = {
    QUERY_VITALS: t("msg.aiAssistant.intentQueryVitals"),
    QUERY_ALERTS: t("msg.aiAssistant.intentQueryAlerts"),
    QUERY_SCHEDULES: t("msg.aiAssistant.intentQuerySchedules"),
    COMPREHENSIVE_ADVICE: t("msg.aiAssistant.intentComprehensiveAdvice"),
    ADD_SCHEDULE: t("msg.aiAssistant.intentAddSchedule"),
    FREE_CHAT: t("msg.aiAssistant.modeFree"),
    UNKNOWN: t("msg.aiAssistant.intentUnknown"),
  };
  return map[intent] || intent || "";
}

function formatModeLabel(mode) {
  const map = {
    deepseek: t("msg.aiAssistant.modeDeepseek"),
    fallback: t("msg.aiAssistant.modeFallback"),
    error: t("msg.aiAssistant.modeError"),
  };
  return map[mode] || mode || "";
}

function localGet(url, params = {}) {
  return request({
    url,
    method: "get",
    params,
  });
}

function localPost(url, data = {}) {
  return request({
    url,
    method: "post",
    data,
  });
}

function displayValue(value, suffix = "") {
  if (value === undefined || value === null || value === "") return "--";
  return `${value}${suffix}`;
}

function normalizeList(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.list)) return payload.list;
  if (Array.isArray(payload?.records)) return payload.records;
  if (Array.isArray(payload?.data?.list)) return payload.data.list;
  if (Array.isArray(payload?.data?.records)) return payload.data.records;
  return [];
}

function sortByTimeDesc(list, key) {
  return [...list].sort((a, b) => {
    const t1 = new Date(a?.[key] || 0).getTime();
    const t2 = new Date(b?.[key] || 0).getTime();
    return t2 - t1;
  });
}
function unwrapAiResponse(res) {
  if (!res) return {};

  // 1) 直接就是业务数据
  if (typeof res === "object" && "answer" in res) {
    return res;
  }

  // 2) { code, message, data: {...真正业务数据...} }
  if (
    typeof res === "object" &&
    "code" in res &&
    res.data &&
    typeof res.data === "object"
  ) {
    return res.data;
  }

  // 3) axios 原始响应：{ data: { code, message, data: {...} } }
  if (
    res.data &&
    typeof res.data === "object" &&
    "code" in res.data &&
    res.data.data &&
    typeof res.data.data === "object"
  ) {
    return res.data.data;
  }

  // 4) axios 原始响应：{ data: {...真正业务数据...} }
  if (res.data && typeof res.data === "object" && "answer" in res.data) {
    return res.data;
  }

  return {};
}
function buildDataPreview(payload) {
  if (!payload) return "";
  try {
    return JSON.stringify(payload, null, 2);
  } catch {
    return "";
  }
}

function pushMessage(message) {
  messages.value.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...message,
  });

  nextTick(() => {
    const dom = messageContainerRef.value;
    if (dom) dom.scrollTop = dom.scrollHeight;
  });
}

function clearMessages() {
  messages.value = [];
}

function fillRecommendedQuestion() {
  inputText.value =
    chatMode.value === "analysis"
      ? t("msg.aiAssistant.recommendedQuestionAnalysis")
      : t("msg.aiAssistant.recommendedQuestionFree");
}

function askQuick(prompt) {
  inputText.value = prompt;
  sendMessage();
}

async function analyzeCurrentData() {
  chatMode.value = "analysis";
  inputText.value = t("msg.aiAssistant.recommendedQuestionAnalysis");
  await sendMessage();
}

async function loadDatabaseData() {
  loadingData.value = true;
  dbError.value = "";

  try {
    const uid = currentUserId.value;

    const [vitalRes, alertRes, scheduleRes] = await Promise.allSettled([
      localGet("/local/vitalSigns/list", {
        userId: uid,
        pageNum: 1,
        pageSize: 5,
      }),
      localGet("/local/alert/list", {
        userId: uid,
        pageNum: 1,
        pageSize: 20,
      }),
      localGet("/local/schedule/list", {
        userId: uid,
        pageNum: 1,
        pageSize: 20,
      }),
    ]);

    const vitalPayload =
      vitalRes.status === "fulfilled" ? vitalRes.value : null;
    const alertPayload =
      alertRes.status === "fulfilled" ? alertRes.value : null;
    const schedulePayload =
      scheduleRes.status === "fulfilled" ? scheduleRes.value : null;

    const vitalList = normalizeList(vitalPayload);
    const latestVital =
      sortByTimeDesc(vitalList, "recordTime")[0] ||
      vitalPayload?.latest ||
      null;

    const alertList = normalizeList(alertPayload);
    const scheduleList = normalizeList(schedulePayload);

    dashboard.latestVitalRecord = latestVital;
    dashboard.alertList = alertList;
    dashboard.scheduleList = scheduleList;

    dashboard.latestHeartRate =
      latestVital?.heartRate !== undefined && latestVital?.heartRate !== null
        ? `${latestVital.heartRate}`
        : "--";

    dashboard.latestHeartRateNote =
      latestVital?.note || latestVital?.recordTime || localizedNoRecord.value;

    dashboard.unreadAlerts = alertList.filter(
      (item) => Number(item.isRead) === 0,
    ).length;

    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate(),
    ).padStart(2, "0")}`;

    dashboard.todayTodos = scheduleList.filter((item) => {
      const raw =
        item.scheduleDate || item.date || item.startTime || item.planTime || "";
      const status = String(item.status || "");
      const text = String(raw);
      const isToday = text.includes(todayStr);
      const notDone =
        status !== "已完成" && status !== "done" && status !== "COMPLETED";
      return isToday && notDone;
    }).length;

    const hasAnySuccess = [vitalRes, alertRes, scheduleRes].some(
      (item) => item.status === "fulfilled",
    );

    if (!hasAnySuccess) {
      dbError.value = t("msg.aiAssistant.localDataLoadFailed");
    }
  } catch (error) {
    console.error("加载 Node 本地数据失败:", error);
    dbError.value = t("msg.aiAssistant.localDataLoadFailed");
  } finally {
    loadingData.value = false;
  }
}

async function sendMessage() {
  const text = inputText.value.trim();
  if (!text || sending.value) return;

  pushMessage({
    role: "user",
    content: text,
  });

  const currentInput = text;
  inputText.value = "";
  sending.value = true;

  try {
    const isAnalysis = chatMode.value === "analysis";

    const payload = {
      userId: currentUserId.value,
      input: currentInput,
      useReasoner: true,
      includeReasoning: false,
      scene: isAnalysis ? "analysis" : "free_chat",
      sourceContext: isAnalysis
        ? {
            latestVital: dashboard.latestVitalRecord,
            alertList: dashboard.alertList.slice(0, 10),
            scheduleList: dashboard.scheduleList.slice(0, 10),
            unreadAlerts: dashboard.unreadAlerts,
            todayTodos: dashboard.todayTodos,
          }
        : null,
    };

    console.log("[sendMessage] chatMode =", chatMode.value);
    console.log("[sendMessage] payload =", payload);

    const res = await localPost("/local/ai/chat", payload);

    console.log("[sendMessage] raw response =", res);

    const result = unwrapAiResponse(res);

    console.log("[sendMessage] unwrapped result =", result);

    pushMessage({
      role: "assistant",
      content: result.answer || t("msg.aiAssistant.answerEmpty"),
      intent: result.intent || result.parsedCommand?.intent || "",
      mode: result.mode || "",
      dataPreview: buildDataPreview(result.data || result.result || null),
    });
  } catch (error) {
    console.error("AI 对话失败:", error);
    pushMessage({
      role: "assistant",
      content: t("msg.aiAssistant.aiServiceFailed"),
      mode: "error",
    });
  } finally {
    sending.value = false;
  }
}

onMounted(async () => {
  await loadDatabaseData();
});
</script>

<style scoped lang="less">
.lang-select {
  right: 10px;
  top: 10px;
  filter: brightness(0.7) invert(1);
}

.ai-assistant-page {
  padding: 12px;
  background: #f5f7fa;
  height: calc(100vh - 88px);
  min-height: 620px;
  box-sizing: border-box;
  overflow: hidden;
}

.page-row {
  height: 100%;
}

.page-col {
  height: 100%;
}

.left-panel,
.chat-card {
  height: 100%;
}

.left-panel {
  overflow: hidden;
}

.left-scroll {
  height: 100%;
  overflow-y: auto;
  padding-right: 4px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.hero-card,
.section-card,
.chat-card {
  border-radius: 18px;
  flex-shrink: 0;
}

.hero-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}

.hero-text {
  min-width: 0;
}

.user-tag {
  flex-shrink: 0;
}

.hero-title {
  font-size: 22px;
  font-weight: 700;
  color: #22324c;
  margin-bottom: 6px;
}

.hero-subtitle {
  font-size: 14px;
  line-height: 1.6;
  color: #5f6b7a;
}

.hero-actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.top-alert {
  margin-top: 12px;
}

.summary-grid {
  margin-top: 0;
  flex-shrink: 0;
}

.summary-card {
  border-radius: 16px;
  min-height: 116px;

  .summary-label {
    font-size: 14px;
    color: #7b8794;
    margin-bottom: 14px;
  }

  .summary-value {
    font-size: 20px;
    font-weight: 700;
    color: #243b53;
    margin-bottom: 8px;
    line-height: 1.2;
  }

  .summary-desc {
    font-size: 12px;
    color: #829ab1;
    line-height: 1.5;
    word-break: break-word;
  }

  &.vital {
    background: linear-gradient(135deg, #eef5ff 0%, #f8fbff 100%);
  }

  &.warning {
    background: linear-gradient(135deg, #fff3f3 0%, #fff8f8 100%);
  }

  &.schedule {
    background: linear-gradient(135deg, #fff8ef 0%, #fffdf8 100%);
  }

  &.context {
    background: linear-gradient(135deg, #f4f9ef 0%, #fbfdf8 100%);
  }
}

.section-header,
.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.context-block + .context-block {
  margin-top: 14px;
}

.context-title {
  font-size: 15px;
  font-weight: 600;
  color: #243b53;
  margin-bottom: 8px;
}

.compact-descriptions :deep(.el-descriptions__label),
.compact-descriptions :deep(.el-descriptions__content) {
  padding-top: 8px;
  padding-bottom: 8px;
  font-size: 13px;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.schedule-item {
  padding: 9px 10px;
  border-radius: 12px;
  background: #f8fafc;
  border: 1px solid #edf2f7;
}

.schedule-title {
  font-size: 14px;
  font-weight: 600;
  color: #243b53;
  margin-bottom: 4px;
}

.schedule-meta {
  font-size: 12px;
  color: #7b8794;
}

.quick-prompts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.prompt-btn {
  margin: 0;
  white-space: normal;
  height: auto;
  min-height: 36px;
  max-width: 100%;
}

.chat-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-card :deep(.el-card__header) {
  padding-bottom: 14px;
  flex-shrink: 0;
}

.chat-card :deep(.el-card__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.chat-title {
  font-size: 18px;
  font-weight: 700;
  color: #243b53;
}

.chat-tools {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.message-container {
  flex: 1;
  min-height: 280px;
  overflow-y: auto;
  padding: 6px 2px 12px;
  background: #f8fafc;
  border-radius: 16px;
}

.empty-chat {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.message-row {
  display: flex;
  gap: 12px;
  margin: 12px 10px;

  &.user {
    flex-direction: row-reverse;

    .bubble {
      background: #e8f1ff;
    }
  }

  &.assistant {
    .bubble {
      background: #ffffff;
    }
  }
}

.avatar {
  width: 36px;
  height: 36px;
  line-height: 36px;
  text-align: center;
  border-radius: 50%;
  background: #6aa9ff;
  color: #fff;
  font-weight: 700;
  flex-shrink: 0;
}

.bubble {
  max-width: calc(100% - 56px);
  border-radius: 16px;
  padding: 12px 14px;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);
}

.bubble-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.role-name {
  font-size: 13px;
  font-weight: 700;
  color: #243b53;
}

.meta-tag {
  margin-left: 0;
}

.bubble-content {
  font-size: 14px;
  line-height: 1.8;
  color: #334e68;
  white-space: pre-wrap;
  word-break: break-word;
}

.bubble-extra {
  margin-top: 10px;
  border-top: 1px dashed #d9e2ec;
  padding-top: 10px;

  .extra-title {
    font-size: 12px;
    color: #7b8794;
    margin-bottom: 6px;
  }

  pre {
    margin: 0;
    padding: 10px;
    background: #0f172a;
    color: #dbeafe;
    border-radius: 10px;
    overflow-x: auto;
    font-size: 12px;
    line-height: 1.5;
    max-height: 180px;
  }
}

.composer {
  margin-top: 12px;
  flex-shrink: 0;
}

.composer-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  gap: 12px;
  flex-wrap: wrap;
}

.hint {
  font-size: 12px;
  color: #829ab1;
}

.right-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

@media (max-width: 1200px) {
  .ai-assistant-page {
    height: calc(100vh - 84px);
  }

  .hero-title {
    font-size: 20px;
  }

  .summary-card {
    min-height: 108px;
  }
}

@media (max-width: 992px) {
  .ai-assistant-page {
    height: auto;
    min-height: auto;
    overflow: visible;
    padding: 12px;
  }

  .page-row,
  .page-col,
  .left-panel,
  .chat-card,
  .left-scroll {
    height: auto;
    overflow: visible;
  }

  .hero-top,
  .section-header,
  .chat-header,
  .composer-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-actions,
  .chat-tools,
  .right-actions {
    width: 100%;
  }

  .message-container {
    height: 420px;
    min-height: 420px;
    flex: none;
  }
}

@media (max-width: 768px) {
  .summary-card {
    min-height: 102px;
  }

  .hero-title {
    font-size: 18px;
  }

  .hero-subtitle,
  .bubble-content {
    font-size: 13px;
  }
}
</style>
