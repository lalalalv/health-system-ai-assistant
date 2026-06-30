<template>
  <div class="ai-chat-panel">
    <div class="panel-header">
      <div class="title">AI 健康助手</div>
      <div class="sub-title">支持问答、查询与系统联动</div>
    </div>

    <div ref="messageListRef" class="message-list">
      <div
        v-for="item in messages"
        :key="item.id"
        class="message-row"
        :class="item.role"
      >
        <div class="bubble">
          <div class="role-text">
            {{ item.role === "user" ? "我" : "助手" }}
          </div>
          <div class="content">{{ item.content }}</div>

          <div
            v-if="item.type === 'confirmation_required'"
            class="confirm-box"
          >
            <div class="confirm-title">需要确认后才能执行</div>
            <div class="confirm-tool">
              工具：{{ item.toolName }}
            </div>
            <pre class="confirm-args">{{
              formatArgs(item.toolArgs)
            }}</pre>

            <div class="confirm-actions">
              <el-button
                type="primary"
                size="small"
                :loading="confirmLoadingId === item.id"
                @click="handleConfirm(item)"
              >
                确认执行
              </el-button>
              <el-button size="small" @click="handleCancelConfirm(item)">
                取消
              </el-button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="message-row assistant">
        <div class="bubble">
          <div class="role-text">助手</div>
          <div class="content">正在处理中...</div>
        </div>
      </div>
    </div>

    <div class="input-area">
      <el-input
        v-model="inputText"
        type="textarea"
        :rows="3"
        resize="none"
        placeholder="请输入你的问题，例如：帮我看看今天还有几个待办"
        @keydown.enter.prevent="handleEnter"
      />
      <div class="actions">
        <el-button @click="clearMessages">清空</el-button>
        <el-button type="primary" :loading="loading" @click="sendMessage">
          发送
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import { sendChatMessage } from "@/api/ai";

const inputText = ref("");
const loading = ref(false);
const confirmLoadingId = ref("");
const messageListRef = ref(null);

const messages = ref([]);

function buildId() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function appendMessage(message) {
  messages.value.push({
    id: buildId(),
    ...message,
  });
  scrollToBottom();
}

function scrollToBottom() {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight;
    }
  });
}

function formatArgs(args) {
  try {
    return JSON.stringify(args || {}, null, 2);
  } catch {
    return "{}";
  }
}

async function sendMessage() {
  const text = inputText.value.trim();
  if (!text) {
    ElMessage.warning("请输入内容");
    return;
  }

  appendMessage({
    role: "user",
    content: text,
  });

  inputText.value = "";
  loading.value = true;

  try {
    const res = await sendChatMessage({
      message: text,
      confirmed: false,
    });

    if (res.type === "confirmation_required") {
      appendMessage({
        role: "assistant",
        content: res.content || "该操作需要确认。",
        type: "confirmation_required",
        toolName: res.toolName,
        toolArgs: res.toolArgs,
        originalMessage: text,
      });
      return;
    }

    appendMessage({
      role: "assistant",
      content: res.content || "已完成。",
      type: res.type || "answer",
      data: res.data || null,
    });
  } catch (err) {
    console.error(err);
    ElMessage.error("AI 请求失败");
    appendMessage({
      role: "assistant",
      content: "请求失败，请稍后再试。",
      type: "error",
    });
  } finally {
    loading.value = false;
  }
}

async function handleConfirm(item) {
  confirmLoadingId.value = item.id;
  try {
    const res = await sendChatMessage({
      message: item.originalMessage,
      confirmed: true,
      confirmedToolName: item.toolName,
      confirmedToolArgs: item.toolArgs,
    });

    appendMessage({
      role: "assistant",
      content: res.content || "操作已执行。",
      type: res.type || "answer",
      data: res.data || null,
    });
  } catch (err) {
    console.error(err);
    ElMessage.error("确认执行失败");
    appendMessage({
      role: "assistant",
      content: "确认执行失败，请稍后再试。",
      type: "error",
    });
  } finally {
    confirmLoadingId.value = "";
  }
}

function handleCancelConfirm() {
  appendMessage({
    role: "assistant",
    content: "已取消本次操作。",
    type: "cancel",
  });
}

function clearMessages() {
  messages.value = [];
}

function handleEnter(e) {
  if (e.shiftKey) return;
  sendMessage();
}
</script>

<style scoped lang="less">
.ai-chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  border-radius: 12px;
  border: 1px solid #ebeef5;
  overflow: hidden;
}

.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
  background: #f8fafc;

  .title {
    font-size: 18px;
    font-weight: 700;
    color: #303133;
  }

  .sub-title {
    margin-top: 4px;
    font-size: 13px;
    color: #909399;
  }
}

.message-list {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  background: #f5f7fa;
}

.message-row {
  display: flex;
  margin-bottom: 14px;

  &.user {
    justify-content: flex-end;
  }

  &.assistant {
    justify-content: flex-start;
  }
}

.bubble {
  max-width: 75%;
  padding: 12px 14px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .role-text {
    font-size: 12px;
    color: #909399;
    margin-bottom: 6px;
  }

  .content {
    white-space: pre-wrap;
    word-break: break-word;
    line-height: 1.7;
    color: #303133;
  }
}

.user .bubble {
  background: #409eff;
  .role-text,
  .content {
    color: #fff;
  }
}

.confirm-box {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px dashed #dcdfe6;

  .confirm-title {
    font-size: 13px;
    font-weight: 600;
    color: #e6a23c;
    margin-bottom: 8px;
  }

  .confirm-tool {
    font-size: 13px;
    color: #606266;
    margin-bottom: 8px;
  }

  .confirm-args {
    margin: 0 0 10px 0;
    padding: 10px;
    background: #f8f8f8;
    border-radius: 8px;
    font-size: 12px;
    color: #606266;
    overflow-x: auto;
  }

  .confirm-actions {
    display: flex;
    gap: 8px;
  }
}

.input-area {
  padding: 16px;
  border-top: 1px solid #ebeef5;
  background: #fff;

  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 12px;
  }
}
</style>