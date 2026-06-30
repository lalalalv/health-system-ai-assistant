<template>
  <div class="page-alert-center">
    <!-- 顶部统计与操作栏 -->
    <div class="header-section">
      <div class="title-area">
        <h2>{{ $t("msg.alertCenter.title") }}</h2>
        <el-badge
          :value="unreadCount"
          :max="99"
          class="unread-badge"
          :hidden="unreadCount === 0"
        >
          <el-button @click="fetchUnreadCount">
            {{ $t("msg.alertCenter.unreadBtn") }}
          </el-button>
        </el-badge>
      </div>

      <div class="action-area">
        <el-button
          type="danger"
          plain
          :icon="Delete"
          :disabled="selectedIds.length === 0"
          @click="handleBatchDelete"
        >
          {{ $t("msg.alertCenter.batchDelete") }}
        </el-button>
        <el-button type="primary" :icon="Refresh" @click="handleRefresh">
          {{ $t("msg.alertCenter.refresh") }}
        </el-button>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <el-card class="filter-card" shadow="never">
      <el-form :inline="true" :model="queryParams" class="filter-form">
        <el-form-item :label="$t('msg.alertCenter.filter.severity')">
          <el-select
            v-model="queryParams.severity"
            :placeholder="$t('msg.alertCenter.filter.all')"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option
              :label="$t('msg.alertCenter.severity.urgent')"
              value="紧急"
            />
            <el-option
              :label="$t('msg.alertCenter.severity.high')"
              value="高"
            />
            <el-option
              :label="$t('msg.alertCenter.severity.medium')"
              value="中"
            />
            <el-option :label="$t('msg.alertCenter.severity.low')" value="低" />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.alertCenter.filter.handled')">
          <el-select
            v-model="queryParams.handled"
            :placeholder="$t('msg.alertCenter.filter.all')"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option
              :label="$t('msg.alertCenter.handled.unhandled')"
              :value="0"
            />
            <el-option
              :label="$t('msg.alertCenter.handled.handled')"
              :value="1"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.alertCenter.filter.read')">
          <el-select
            v-model="queryParams.isRead"
            :placeholder="$t('msg.alertCenter.filter.all')"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option :label="$t('msg.alertCenter.read.unread')" :value="0" />
            <el-option :label="$t('msg.alertCenter.read.read')" :value="1" />
          </el-select>
        </el-form-item>

        <!-- 管理员才显示用户ID筛选框，普通用户隐藏 -->
        <el-form-item
          v-if="isAdmin"
          :label="$t('msg.alertCenter.filter.userId')"
        >
          <el-select
            v-model="queryParams.userId"
            filterable
            remote
            clearable
            reserve-keyword
            :remote-method="remoteSearchUser"
            :loading="userOptionsLoading"
            style="width: 260px"
            :placeholder="userSelectPlaceholder"
            @change="handleSearch"
            @clear="handleSearch"
            @visible-change="onUserSelectVisibleChange"
          >
            <el-option
              v-for="opt in userOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            {{ $t("msg.alertCenter.filter.search") }}
          </el-button>
          <el-button @click="resetQuery">
            {{ $t("msg.alertCenter.filter.reset") }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 预警列表 -->
    <el-card class="table-card" shadow="hover">
      <el-table
        v-loading="loading"
        :data="alertList"
        style="width: 100%"
        @selection-change="handleSelectionChange"
        row-key="id"
        stripe
        border
        :header-cell-style="{ background: '#f8fafc', fontWeight: 600 }"
      >
        <el-table-column type="selection" width="55" />

        <el-table-column
          prop="alertType"
          :label="$t('msg.alertCenter.table.alertType')"
          min-width="80"
          show-overflow-tooltip
        />

        <el-table-column
          prop="severity"
          :label="$t('msg.alertCenter.table.severity')"
          width="140"
        >
          <template #default="scope">
            <el-tag :type="getSeverityType(scope.row.severity)" effect="dark">
              {{ getSeverityLabel(scope.row.severity) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column
          prop="message"
          :label="$t('msg.alertCenter.table.message')"
          min-width="200"
          show-overflow-tooltip
        />

        <el-table-column
          prop="createdTime"
          :label="$t('msg.alertCenter.table.time')"
          width="180"
        >
          <template #default="scope">
            {{ formatDate(scope.row.createdTime) }}
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('msg.alertCenter.table.status')"
          width="190"
        >
          <template #default="scope">
            <div class="status-tags">
              <el-tag
                v-if="scope.row.handled === 1"
                type="success"
                size="small"
              >
                {{ $t("msg.alertCenter.handled.handled") }}
              </el-tag>
              <el-tag v-else type="danger" size="small">
                {{ $t("msg.alertCenter.handled.unhandled") }}
              </el-tag>

              <el-tag
                v-if="scope.row.isRead === 1"
                type="info"
                size="small"
                effect="plain"
              >
                {{ $t("msg.alertCenter.read.read") }}
              </el-tag>
              <el-tag v-else type="warning" size="small" effect="plain">
                {{ $t("msg.alertCenter.read.unread") }}
              </el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('msg.alertCenter.table.actions')"
          width="180"
          fixed="right"
        >
          <template #default="scope">
            <el-button link type="primary" @click="openDetail(scope.row)">
              {{ $t("msg.alertCenter.table.detail") }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(scope.row)">
              {{ $t("msg.alertCenter.table.delete") }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSearch"
          @current-change="loadData"
          background
        />
      </div>
    </el-card>

    <!-- 详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :title="$t('msg.alertCenter.dialog.title')"
      width="600px"
      destroy-on-close
    >
      <div v-if="currentAlert" class="alert-detail">
        <el-alert
          :title="
            t('msg.alertCenter.dialog.alertTitle', {
              severity: getSeverityLabel(currentAlert.severity),
              type: currentAlert.alertType,
            })
          "
          :type="getSeverityType(currentAlert.severity)"
          :description="currentAlert.message"
          show-icon
          :closable="false"
          class="mb-4"
        />

        <el-descriptions :column="1" border class="mt-4">
          <el-descriptions-item :label="$t('msg.alertCenter.dialog.time')">
            {{ formatDate(currentAlert.createdTime) }}
          </el-descriptions-item>

          <el-descriptions-item :label="$t('msg.alertCenter.dialog.userId')">
            {{ currentAlert.userId }}
          </el-descriptions-item>

          <el-descriptions-item :label="$t('msg.alertCenter.dialog.source')">
            {{ currentAlert.sourceTable }} (ID: {{ currentAlert.sourceId }})
          </el-descriptions-item>

          <el-descriptions-item :label="$t('msg.alertCenter.dialog.trigger')">
            <div class="json-viewer">
              <pre>{{ parseTriggerValue(currentAlert.triggerValue) }}</pre>
            </div>
          </el-descriptions-item>
        </el-descriptions>

        <div class="handle-status-area mt-4">
          <span class="label">{{
            $t("msg.alertCenter.dialog.currentStatus")
          }}</span>
          <el-tag :type="currentAlert.handled === 1 ? 'success' : 'danger'">
            {{
              currentAlert.handled === 1
                ? $t("msg.alertCenter.handled.handled")
                : $t("msg.alertCenter.handled.unhandled")
            }}
          </el-tag>
        </div>
      </div>

      <template #footer>
        <el-button @click="detailVisible = false">
          {{ $t("msg.alertCenter.dialog.close") }}
        </el-button>

        <el-button
          v-if="currentAlert && currentAlert.handled === 0"
          type="primary"
          @click="markAsHandled"
          :loading="handlingLoading"
        >
          {{ $t("msg.alertCenter.dialog.markHandled") }}
        </el-button>

        <el-button v-else type="success" disabled plain>
          {{ $t("msg.alertCenter.dialog.handledDone") }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { useAllDataStore } from "@/stores";
import { ElMessage, ElMessageBox } from "element-plus";
import { Delete, Refresh } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import api from "../api/api";
import { useI18n } from "vue-i18n";
import { useCurrentUserId } from "@/composables/useCurrentUserId";

const { t } = useI18n();
const store = useAllDataStore(); // 获取 store

// —— 用户下拉数据（管理员筛选用）——
const userOptions = ref([]);
const userOptionsLoading = ref(false);

// 可选：做一个 userId -> username 映射，后面表格显示用户名会用到
const userMap = ref({});

// 选择器 placeholder：不强依赖新增 i18n key，避免你还要补语言包
const userSelectPlaceholder = computed(() => "可按用户名/ID搜索");

// 下拉展开时，若还没加载过，先拉一批
const onUserSelectVisibleChange = (visible) => {
  if (visible && userOptions.value.length === 0) {
    remoteSearchUser("");
  }
};

// 远程搜索用户：keyword 可以是用户名，也可以是 ID
const remoteSearchUser = async (keyword) => {
  userOptionsLoading.value = true;
  try {
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 50,
      query: keyword || "",
    });

    const map = {};
    const opts = (res.list || []).map((u) => {
      map[u.id] = u.username;
      return {
        value: u.id,
        label: `${u.username} (ID:${u.id})`,
      };
    });
    userMap.value = { ...userMap.value, ...map };
    console.log(userOptions.value);
    userOptions.value = opts;
  } catch (e) {
    console.error("加载用户列表失败", e);
  } finally {
    userOptionsLoading.value = false;
  }
};

// 计算属性：当前用户是否为管理员
const isAdmin = computed(() => store.state.role === "超级管理员");

// 计算属性：获取当前用户的 ID
// 根据你的 store，userId 可能不存在 state 根级别，这里需要根据你的实际登录逻辑确认
// 假设登录后 store 会存有用户信息，或者我们需要单独获取一次用户信息
// 为了稳妥，如果你 store 里没有直接存 id，建议在 onMounted 里调用一次 getUserData
const currentUserId = ref(null);

// 初始化 queryParams
const queryParams = reactive({
  userId: "",
  severity: "",
  handled: "",
  isRead: "",
  pageNum: 1,
  pageSize: 10,
});

// 状态数据
const loading = ref(false);
const handlingLoading = ref(false);
const alertList = ref([]);
const total = ref(0);
const unreadCount = ref(0);
const selectedIds = ref([]);
const detailVisible = ref(false);
const currentAlert = ref(null);

// 严重程度：后端中文值 -> i18n key
const severityKeyMap = {
  紧急: "urgent",
  高: "high",
  中: "medium",
  低: "low",
};
const getSeverityLabel = (severity) => {
  const k = severityKeyMap[severity];
  return k ? t(`msg.alertCenter.severity.${k}`) : severity || "-";
};

// 初始化
onMounted(async () => {
  // 1. 获取当前用户 ID (如果 store 里没有现成的)
  // 假设用户名存在 store.state.userName 中
  if (store.state.userName) {
    try {
      // 通过用户名查用户信息拿到 ID
      const res = await api.getUserData({
        query: store.state.userName,
        pageNum: 1,
        pageSize: 1,
      });
      if (res.list && res.list.length > 0) {
        currentUserId.value = res.list[0].id;
      }
    } catch (e) {
      console.error("获取当前用户信息失败", e);
    }
  }

  loadData();
  fetchUnreadCount();
});
// --- API 方法 ---
// 加载列表
const loadData = async () => {
  loading.value = true;
  try {
    const params = { ...queryParams };

    // 权限控制：普通用户强制只查自己的
    if (!isAdmin.value) {
      if (currentUserId.value) {
        params.userId = currentUserId.value;
      }
    } else {
      if (!params.userId) delete params.userId;
    }

    const res = await api.getAlertList(params);
    alertList.value = res.list || [];
    total.value = res.total || 0;
  } catch (error) {
    console.error("获取预警列表失败", error);
    ElMessage.error(t("msg.alertCenter.message.fetchFail"));
  } finally {
    loading.value = false;
  }
};

// 获取未读数量
const fetchUnreadCount = async () => {
  try {
    const params = {};
    if (!isAdmin.value && currentUserId.value) {
      params.userId = currentUserId.value;
    }
    // 管理员传空对象，即获取所有未读（或者管理员也只看自己的？通常预警中心管理员看全局）
    // 如果管理员只看全局未读，就不传 userId
    const res = await api.getUnreadAlertCount(params);
    unreadCount.value = res;
  } catch (error) {
    console.error(error);
  }
};

const handleSearch = () => {
  queryParams.pageNum = 1;
  loadData();
};

const resetQuery = () => {
  queryParams.severity = "";
  queryParams.handled = "";
  queryParams.isRead = "";
  // 管理员重置时清空输入框，普通用户重置时不影响隐藏的逻辑
  if (isAdmin.value) {
    queryParams.userId = "";
  }
  handleSearch();
};

const handleRefresh = () => {
  loadData();
  fetchUnreadCount();
};

const handleSelectionChange = (selection) => {
  selectedIds.value = selection.map((item) => item.id);
};

// 删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      t("msg.alertCenter.message.deleteConfirm"),
      t("msg.alertCenter.message.deleteConfirmTitle"),
      {
        confirmButtonText: t("msg.alertCenter.table.delete"),
        cancelButtonText: t("msg.universal.cancel"),
        type: "warning",
      }
    );
    await api.deleteAlert({ id: row.id });
    ElMessage.success(t("msg.alertCenter.message.deleteSuccess"));
    loadData();
    fetchUnreadCount();
  } catch (e) {
    // 取消不提示；真正失败才提示
    if (e !== "cancel")
      ElMessage.error(t("msg.alertCenter.message.deleteFail"));
  }
};

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm(
      t("msg.alertCenter.message.batchDeleteConfirm", {
        count: selectedIds.value.length,
      }),
      t("msg.alertCenter.message.batchDeleteTitle"),
      {
        confirmButtonText: t("msg.universal.confirm"),
        cancelButtonText: t("msg.universal.cancel"),
        type: "danger",
      }
    );

    const res = await api.batchDeleteAlerts({ ids: selectedIds.value });
    if (res.code === 200) {
      ElMessage.success(
        res.message || t("msg.alertCenter.message.batchDeleteSuccess")
      );
      loadData();
      fetchUnreadCount();
      selectedIds.value = [];
    }
  } catch (e) {
    if (e !== "cancel")
      ElMessage.error(t("msg.alertCenter.message.batchDeleteFail"));
  }
};

// 打开详情
const openDetail = async (row) => {
  try {
    const res = await api.getAlertDetail({ id: row.id });
    currentAlert.value = res;
    detailVisible.value = true;

    // 自动标已读
    if (currentAlert.value.isRead === 0) {
      api.markAlertRead({ id: row.id }).then(() => {
        row.isRead = 1;
        fetchUnreadCount();
      });
    }
  } catch (error) {
    ElMessage.error(t("msg.alertCenter.message.detailFail"));
  }
};

// 标记已处理
const markAsHandled = async () => {
  if (!currentAlert.value) return;
  handlingLoading.value = true;
  try {
    await api.markAlertHandled({ id: currentAlert.value.id });
    ElMessage.success(t("msg.alertCenter.message.handledSuccess"));
    currentAlert.value.handled = 1;
    const item = alertList.value.find((i) => i.id === currentAlert.value.id);
    if (item) item.handled = 1;
    detailVisible.value = false;
  } catch (error) {
    ElMessage.error(t("msg.alertCenter.message.handledFail"));
  } finally {
    handlingLoading.value = false;
  }
};

// 严重程度样式（保持你原来的规则）
const getSeverityType = (severity) => {
  switch (severity) {
    case "紧急":
      return "danger";
    case "高":
      return "warning";
    case "中":
      return "warning";
    case "低":
      return "info";
    default:
      return "";
  }
};

const formatDate = (timeStr) => {
  if (!timeStr) return "-";
  return dayjs(timeStr).format("YYYY-MM-DD HH:mm:ss");
};

const parseTriggerValue = (jsonStr) => {
  if (!jsonStr) return t("msg.alertCenter.dialog.noDetail");
  try {
    const obj = JSON.parse(jsonStr);
    return JSON.stringify(obj, null, 2);
  } catch (e) {
    return jsonStr;
  }
};
</script>

<style scoped lang="less">
/* 样式保持不变（仅改写为嵌套写法） */
.page-alert-center {
  padding: 28px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 56px);
  box-sizing: border-box;

  /* 顶部 */
  .header-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 28px;
    padding-bottom: 20px;
    border-bottom: 1px solid #e8ebf0;

    .title-area {
      display: flex;
      align-items: center;
      gap: 20px;

      h2 {
        margin: 0;
        font-size: 26px;
        color: #1d2939;
        font-weight: 700;
      }

      .el-button {
        border-radius: 8px;
        padding: 9px 16px;
        font-weight: 500;
        transition: all 0.25s ease;

        &:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
        }
      }
    }

    .unread-badge {
      --el-badge-bg-color: #f43f5e;
      --el-badge-text-color: #ffffff;
      --el-badge-font-size: 12px;
    }

    .action-area {
      display: flex;
      gap: 14px;

      .el-button {
        border-radius: 8px;
        padding: 9px 18px;
        font-weight: 500;
        transition: all 0.25s ease;

        &:hover {
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
        }
      }
    }
  }

  /* 筛选卡片 */
  .filter-card {
    margin-bottom: 28px;
    border-radius: 12px;
    border: 1px solid #e8ebf0;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);

    .filter-form {
      margin-bottom: -18px;
      padding: 20px 15px;

      .el-form-item {
        margin-right: 20px;
        margin-bottom: 15px;
      }

      .el-form-item__label {
        color: #475467;
        font-weight: 600;
        font-size: 14px;
      }

      .el-select,
      .el-input {
        border-radius: 8px;
        border: 1px solid #d9dce3;
        transition: all 0.2s ease;

        &:focus-within {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.08);
        }
      }
    }
  }

  /* 表格卡片 */
  .table-card {
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #e8ebf0;
    background: #ffffff;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);

    .status-tags {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
    }

    .pagination-container {
      margin-top: 24px;
      display: flex;
      justify-content: flex-end;
      padding: 0 10px 10px 0;
    }
  }

  /* 详情弹窗内容 */
  .alert-detail {
    font-size: 14px;

    .json-viewer {
      background-color: #f8fafc;
      padding: 18px;
      border-radius: 8px;
      font-family: "Consolas", "Microsoft Yahei", monospace;
      white-space: pre-wrap;
      max-height: 240px;
      overflow-y: auto;
      font-size: 13px;
      color: #1e293b;
      line-height: 1.7;
      border: 1px solid #e8ebf0;
    }
  }

  /* 工具类（保持原名不变） */
  .mb-4 {
    margin-bottom: 16px;
  }
  .mt-4 {
    margin-top: 16px;
  }

  .handle-status-area {
    padding-top: 20px;
    margin-top: 10px;
    border-top: 1px dashed #e8ebf0;

    .label {
      color: #475467;
      font-weight: 600;
      margin-right: 10px;
      font-size: 14px;
    }
  }

  /* ===== Element Plus 深度样式集中放这里（不改变选择器效果） ===== */
  :deep(.el-table) {
    --el-table-row-hover-bg-color: #fafbff;
    --el-table-border-color: #e8ebf0;
    --el-table-header-text-color: #1d2939;
    --el-table-text-color-primary: #344054;
  }

  :deep(.el-table thead tr th) {
    padding: 0 12px;
  }

  :deep(.el-table tr) {
    height: 60px;
  }

  :deep(.el-table td) {
    color: #344054;
    font-size: 14px;
    border-bottom: 1px solid #f2f4f7;
  }

  :deep(.el-table--striped .el-table__body tr.el-table__row--striped td) {
    background-color: #f9fafb;
  }

  :deep(.el-tag) {
    border-radius: 6px;
    font-weight: 500;
  }

  :deep(.el-tag--dark) {
    padding: 3px 8px;
    font-size: 12px;
  }

  :deep(.el-tag.size-small) {
    padding: 2px 6px;
    font-size: 11px;
  }

  :deep(.el-pagination) {
    --el-pagination-current-page-bg-color: #3b82f6;
    --el-pagination-bg-color: transparent;

    .el-pager {
      li {
        border-radius: 6px;
        margin: 0 2px;

        &:hover:not(.disabled):not(.is-active) {
          color: #3b82f6;
        }
      }
    }
  }

  :deep(.el-dialog) {
    --el-dialog-border-radius: 12px;
  }

  :deep(.el-dialog__header) {
    padding: 20px 24px;
    border-bottom: 1px solid #e8ebf0;
  }

  :deep(.el-dialog__title) {
    font-weight: 700;
    color: #1d2939;
    font-size: 18px;
  }

  :deep(.el-dialog__body) {
    padding: 24px;
  }

  :deep(.el-dialog__footer) {
    padding: 16px 24px 20px;
    border-top: 1px solid #e8ebf0;
  }

  :deep(.el-descriptions) {
    --el-descriptions-border-color: #e8ebf0;
  }

  :deep(.el-descriptions-item__label) {
    background-color: #f9fafb;
    font-weight: 600;
    color: #475467;
  }

  :deep(.el-button--link) {
    font-weight: 600;
    font-size: 14px;
    transition: all 0.2s ease;

    &:hover {
      color: #2563eb;
    }

    &.el-button--danger:hover {
      color: #f43f5e;
    }
  }
}
</style>
