<template>
  <div class="ai-assistant-page">
    <el-row :gutter="16" class="page-row">
      <el-col :xs="24" :lg="9" class="page-col">
        <div class="left-panel">
          <div class="left-scroll">
            <el-card shadow="hover" class="hero-card">
              <div class="hero-top">
                <div class="hero-text">
                  <div class="hero-title">AI 健康助手</div>
                  <div class="hero-subtitle">
                    当前页面全部改为读取 Node
                    本地数据，可直接做数据分析，也支持和 AI 自由问询
                  </div>
                </div>
                <el-tag type="success" effect="dark" class="user-tag">
                  用户ID：{{ currentUserId }}
                </el-tag>
              </div>

              <div class="hero-actions">
                <el-button
                  type="primary"
                  :loading="loadingData"
                  @click="loadDatabaseData"
                >
                  刷新本地数据
                </el-button>
                <el-button plain :loading="sending" @click="analyzeCurrentData">
                  一键分析当前数据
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
                  <div class="summary-label">最新心率</div>
                  <div class="summary-value">
                    {{ dashboard.latestHeartRate }}
                  </div>
                  <div class="summary-desc">
                    {{ dashboard.latestHeartRateNote }}
                  </div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card sleep">
                  <div class="summary-label">最近睡眠时长</div>
                  <div class="summary-value">
                    {{ dashboard.latestSleepDuration }}
                  </div>
                  <div class="summary-desc">
                    {{ dashboard.latestSleepNote }}
                  </div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card warning">
                  <div class="summary-label">未读预警</div>
                  <div class="summary-value">{{ dashboard.unreadAlerts }}</div>
                  <div class="summary-desc">来自 Node 本地预警</div>
                </el-card>
              </el-col>

              <el-col :span="12">
                <el-card shadow="hover" class="summary-card schedule">
                  <div class="summary-label">今日待办</div>
                  <div class="summary-value">{{ dashboard.todayTodos }}</div>
                  <div class="summary-desc">来自 Node 本地日程</div>
                </el-card>
              </el-col>
            </el-row>

            <el-card shadow="hover" class="section-card">
              <template #header>
                <div class="section-header">
                  <span>本地数据库数据概览</span>
                  <el-tag size="small" effect="plain">Node local</el-tag>
                </div>
              </template>

              <div class="context-block">
                <div class="context-title">体征数据</div>
                <el-descriptions
                  :column="2"
                  border
                  size="small"
                  class="compact-descriptions"
                >
                  <el-descriptions-item label="心率">
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.heartRate,
                        "次/分",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item label="血压">
                    {{ bloodPressureText }}
                  </el-descriptions-item>
                  <el-descriptions-item label="血氧">
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.bloodOxygen,
                        "%",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item label="体温">
                    {{
                      displayValue(
                        dashboard.latestVitalRecord?.bodyTemperature,
                        "℃",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item label="记录时间" :span="2">
                    {{ dashboard.latestVitalRecord?.recordTime || "--" }}
                  </el-descriptions-item>
                  <el-descriptions-item label="备注" :span="2">
                    {{ dashboard.latestVitalRecord?.note || "--" }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>

              <div class="context-block">
                <div class="context-title">睡眠数据</div>
                <el-descriptions
                  :column="2"
                  border
                  size="small"
                  class="compact-descriptions"
                >
                  <el-descriptions-item label="最近日期">
                    {{
                      dashboard.latestSleepRecord?.recordDate ||
                      dashboard.latestSleepRecord?.sleepDate ||
                      dashboard.latestSleepRecord?.date ||
                      "--"
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item label="睡眠时长">
                    {{ dashboard.latestSleepDuration }}
                  </el-descriptions-item>
                  <el-descriptions-item label="睡眠质量">
                    {{
                      displayValue(
                        dashboard.latestSleepRecord?.qualityScore ??
                          dashboard.latestSleepRecord?.sleepQuality,
                        "分",
                      )
                    }}
                  </el-descriptions-item>
                  <el-descriptions-item label="睡眠备注">
                    {{ dashboard.latestSleepRecord?.note || "--" }}
                  </el-descriptions-item>
                </el-descriptions>
              </div>

              <div class="context-block">
                <div class="context-title">最近日程</div>
                <el-empty
                  v-if="!dashboard.scheduleList.length"
                  :image-size="48"
                  description="暂无日程"
                />
                <div v-else class="schedule-list">
                  <div
                    v-for="item in dashboard.scheduleList.slice(0, 3)"
                    :key="item.id"
                    class="schedule-item"
                  >
                    <div class="schedule-title">
                      {{ item.title || item.name || "未命名日程" }}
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
            </el-card>

            <el-card shadow="hover" class="section-card">
              <template #header>
                <div class="section-header">
                  <span>快捷问题</span>
                  <el-tag size="small" type="info" effect="plain"
                    >点击直接提问</el-tag
                  >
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
              <div class="chat-title">AI 对话区</div>
              <div class="chat-tools">
                <el-radio-group v-model="chatMode" size="small">
                  <el-radio-button label="analysis">智能分析</el-radio-button>
                  <el-radio-button label="free">自由对话</el-radio-button>
                </el-radio-group>
                <el-button text @click="clearMessages">清空对话</el-button>
              </div>
            </div>
          </template>

          <div ref="messageContainerRef" class="message-container">
            <div v-if="!messages.length" class="empty-chat">
              <el-empty
                description="输入问题后，这里会显示分析结果或自由对话内容"
              />
            </div>

            <div
              v-for="msg in messages"
              :key="msg.id"
              class="message-row"
              :class="msg.role"
            >
              <div class="avatar">{{ msg.role === "user" ? "我" : "AI" }}</div>
              <div class="bubble">
                <div class="bubble-meta">
                  <span class="role-name">{{
                    msg.role === "user" ? "我" : "AI 助手"
                  }}</span>
                  <el-tag
                    v-if="msg.intent"
                    size="small"
                    effect="plain"
                    class="meta-tag"
                  >
                    {{ msg.intent }}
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
                    {{ msg.mode }}
                  </el-tag>
                </div>

                <div class="bubble-content">{{ msg.content }}</div>

                <div v-if="msg.dataPreview" class="bubble-extra">
                  <div class="extra-title">结构化结果</div>
                  <pre>{{ msg.dataPreview }}</pre>
                </div>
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
              <div class="hint">Ctrl + Enter 发送</div>
              <div class="right-actions">
                <el-button @click="fillRecommendedQuestion"
                  >填入推荐问题</el-button
                >
                <el-button
                  type="primary"
                  :loading="sending"
                  @click="sendMessage"
                >
                  发送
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
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import request from "@/api/request";
import { useAllDataStore } from "@/stores";

const store = useAllDataStore();
const currentUserId = computed(() => Number(store.state.userID || 1));

const loadingData = ref(false);
const sending = ref(false);
const dbError = ref("");
const messageContainerRef = ref(null);
const chatMode = ref("analysis");
const inputText = ref("");
const messages = ref([]);

const dashboard = reactive({
  latestHeartRate: "--",
  latestHeartRateNote: "暂无记录",
  latestSleepDuration: "--",
  latestSleepNote: "暂无记录",
  unreadAlerts: 0,
  todayTodos: 0,
  latestVitalRecord: null,
  latestSleepRecord: null,
  alertList: [],
  scheduleList: [],
});

const quickPrompts = [
  "结合我的体征和睡眠数据，给我一个今晚的建议",
  "帮我看看我最近一次体征数据",
  "根据我的睡眠情况，告诉我今天要注意什么",
  "帮我总结一下今天的预警和日程重点",
  "我最近压力大，应该怎么调整作息",
];

const chatPlaceholder = computed(() =>
  chatMode.value === "analysis"
    ? "请输入分析型问题，例如：结合我的体征和睡眠数据，给我一个今晚的建议"
    : "请输入自由对话内容，例如：最近总觉得疲劳，怎么安排作息更合适？",
);

const bloodPressureText = computed(() => {
  const systolic = dashboard.latestVitalRecord?.bloodPressureSystolic;
  const diastolic = dashboard.latestVitalRecord?.bloodPressureDiastolic;
  if (systolic == null && diastolic == null) return "--";
  return `${systolic ?? "--"}/${diastolic ?? "--"} mmHg`;
});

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

function pickLatestSleep(payload) {
  return (
    payload?.latest ||
    payload?.record ||
    payload?.data?.latest ||
    payload?.data?.record ||
    payload ||
    null
  );
}

function normalizeSleepDuration(record) {
  if (!record) return "--";

  const raw =
    record.sleepDuration ??
    record.duration ??
    record.totalSleepMinutes ??
    record.sleepMinutes ??
    null;

  if (raw === null || raw === undefined || raw === "") return "--";

  const minutes = Number(raw);
  if (Number.isNaN(minutes)) return String(raw);

  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h > 0 && m > 0) return `${h}小时${m}分钟`;
  if (h > 0) return `${h}小时`;
  return `${m}分钟`;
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
      ? "结合我的体征、睡眠、预警和今天日程，给我一个简洁建议"
      : "最近总觉得疲劳，怎么安排作息更合理？";
}

function askQuick(prompt) {
  inputText.value = prompt;
  sendMessage();
}

async function analyzeCurrentData() {
  chatMode.value = "analysis";
  inputText.value = "结合我的体征、睡眠、预警和今天日程，给我一个简洁建议";
  await sendMessage();
}

async function loadDatabaseData() {
  loadingData.value = true;
  dbError.value = "";

  try {
    const uid = currentUserId.value;

    const [vitalRes, sleepRes, alertRes, scheduleRes] =
      await Promise.allSettled([
        localGet("/local/vitalSigns/list", {
          userId: uid,
          pageNum: 1,
          pageSize: 5,
        }),
        localGet("/local/sleep/latest", {
          userId: uid,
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
    const sleepPayload =
      sleepRes.status === "fulfilled" ? sleepRes.value : null;
    const alertPayload =
      alertRes.status === "fulfilled" ? alertRes.value : null;
    const schedulePayload =
      scheduleRes.status === "fulfilled" ? scheduleRes.value : null;

    const vitalList = normalizeList(vitalPayload);
    const latestVital =
      sortByTimeDesc(vitalList, "recordTime")[0] ||
      vitalPayload?.latest ||
      null;

    const latestSleep = pickLatestSleep(sleepPayload);
    const alertList = normalizeList(alertPayload);
    const scheduleList = normalizeList(schedulePayload);

    dashboard.latestVitalRecord = latestVital;
    dashboard.latestSleepRecord = latestSleep;
    dashboard.alertList = alertList;
    dashboard.scheduleList = scheduleList;

    dashboard.latestHeartRate =
      latestVital?.heartRate !== undefined && latestVital?.heartRate !== null
        ? `${latestVital.heartRate}`
        : "--";

    dashboard.latestHeartRateNote =
      latestVital?.note || latestVital?.recordTime || "暂无记录";

    dashboard.latestSleepDuration = normalizeSleepDuration(latestSleep);
    dashboard.latestSleepNote =
      latestSleep?.note ||
      latestSleep?.recordDate ||
      latestSleep?.sleepDate ||
      "暂无记录";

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

    const hasAnySuccess = [vitalRes, sleepRes, alertRes, scheduleRes].some(
      (item) => item.status === "fulfilled",
    );

    if (!hasAnySuccess) {
      dbError.value = "Node 本地数据加载失败，请确认 3001 服务已启动";
    }
  } catch (error) {
    console.error("加载 Node 本地数据失败:", error);
    dbError.value = "Node 本地数据加载失败，请确认 3001 服务已启动";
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
    const res = await localPost("/local/ai/chat", {
      userId: currentUserId.value,
      input: currentInput,
      useReasoner: true,
      includeReasoning: false,
      scene: chatMode.value === "analysis" ? "analysis" : "free_chat",
      sourceContext: {
        latestVital: dashboard.latestVitalRecord,
        latestSleep: dashboard.latestSleepRecord,
        alertList: dashboard.alertList.slice(0, 10),
        scheduleList: dashboard.scheduleList.slice(0, 10),
        unreadAlerts: dashboard.unreadAlerts,
        todayTodos: dashboard.todayTodos,
      },
    });

    pushMessage({
      role: "assistant",
      content:
        res?.answer ||
        res?.data?.answer ||
        "已收到你的问题，但暂时没有生成回答。",
      intent:
        res?.intent || res?.data?.intent || res?.parsedCommand?.intent || "",
      mode: res?.mode || res?.data?.mode || "",
      dataPreview: buildDataPreview(res?.data || res?.result),
    });
  } catch (error) {
    console.error("AI 对话失败:", error);
    pushMessage({
      role: "assistant",
      content:
        "AI 服务调用失败，请确认 Node 本地服务已启动，并已配置 /api/local 代理。",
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

  &.sleep {
    background: linear-gradient(135deg, #f4f9ef 0%, #fbfdf8 100%);
  }

  &.warning {
    background: linear-gradient(135deg, #fff3f3 0%, #fff8f8 100%);
  }

  &.schedule {
    background: linear-gradient(135deg, #fff8ef 0%, #fffdf8 100%);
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
