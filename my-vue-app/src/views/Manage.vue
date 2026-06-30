<template>
  <div class="page-schedule">
    <!-- 顶部操作栏 -->
    <div class="header">
      <div class="header-left">
        <h2>{{ $t("msg.schedule.title") }}</h2>
        <el-tag type="info" class="ml-2" effect="dark">
          {{ $t("msg.schedule.todayTodo", { count: todayCount }) }}
        </el-tag>

        <!--  管理员专属：下拉选择用户（按用户名/ID 搜索） -->
        <el-select
          v-if="isAdmin"
          v-model="queryParams.userId"
          class="user-select"
          filterable
          remote
          clearable
          reserve-keyword
          :remote-method="remoteSearchUser"
          :loading="userOptionsLoading"
          style="width: 280px"
          :placeholder="$t('msg.vital.validate.userIdRequired')"
          @change="handleAdminUserChange"
          @clear="handleAdminUserClear"
          @visible-change="onUserSelectVisibleChange"
        >
          <el-option
            v-for="opt in userOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </el-select>
      </div>

      <div class="header-right">
        <el-input
          v-model="queryParams.query"
          :placeholder="$t('msg.schedule.searchPlaceholder')"
          style="width: 240px; margin-right: 12px"
          clearable
          @clear="handleSearch"
          @keyup.enter="handleSearch"
          size="default"
        >
          <template #prefix>
            <el-icon color="#667eea"><Search /></el-icon>
          </template>
        </el-input>

        <el-button
          type="primary"
          :icon="Plus"
          @click="openDialog('add')"
          size="default"
        >
          {{ $t("msg.schedule.add") }}
        </el-button>
      </div>
    </div>

    <!-- 筛选工具栏 -->
    <div class="filter-bar">
      <div class="date-nav">
        <!-- 替换为：双日期时间区间选择器 精确到YYYY-MM-DD HH:mm:ss -->
        <el-date-picker
          v-model="dateTimeRange"
          type="datetimerange"
          :range-separator="$t('msg.schedule.rangeSep')"
          :start-placeholder="$t('msg.schedule.startPlaceholder')"
          :end-placeholder="$t('msg.schedule.endPlaceholder')"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 380px"
          size="default"
          clearable
          @change="handleDateTimeChange"
        />
        <!-- 新增：清空时间筛选按钮 -->
        <el-button
          @click="clearDateTime"
          icon="Delete"
          circle
          size="small"
          type="default"
          plain
          class="ml-2"
        />
      </div>

      <div class="filters">
        <el-select
          v-model="queryParams.status"
          :placeholder="$t('msg.schedule.statusPlaceholder')"
          clearable
          @change="handleSearch"
          style="width: 110px"
          size="default"
        >
          <el-option :label="$t('msg.schedule.status.todo')" value="待办" />
          <el-option :label="$t('msg.schedule.status.doing')" value="进行中" />
          <el-option :label="$t('msg.schedule.status.done')" value="已完成" />
          <el-option
            :label="$t('msg.schedule.status.canceled')"
            value="已取消"
          />
        </el-select>

        <el-select
          v-model="queryParams.type"
          :placeholder="$t('msg.schedule.typePlaceholder')"
          clearable
          @change="handleSearch"
          style="width: 110px"
          size="default"
        >
          <el-option :label="$t('msg.schedule.type.medication')" value="用药" />
          <el-option :label="$t('msg.schedule.type.revisit')" value="复诊" />
          <el-option :label="$t('msg.schedule.type.exercise')" value="运动" />
          <el-option :label="$t('msg.schedule.type.other')" value="其他" />
        </el-select>

        <el-select
          v-model="queryParams.priority"
          :placeholder="$t('msg.schedule.priorityPlaceholder')"
          clearable
          @change="handleSearch"
          style="width: 110px"
          size="default"
        >
          <el-option :label="$t('msg.schedule.priority.high')" value="高" />
          <el-option :label="$t('msg.schedule.priority.medium')" value="中" />
          <el-option :label="$t('msg.schedule.priority.low')" value="低" />
          <el-option :label="$t('msg.schedule.priority.urgent')" value="紧急" />
        </el-select>
      </div>
    </div>

    <!-- 日程时间轴列表 -->
    <el-card
      class="schedule-list-card"
      shadow="hover"
      v-loading="loading"
      border
    >
      <template #header>
        <div class="card-header">
          <span>{{ $t("msg.schedule.listTitle") }}</span>
          <el-badge :value="total" :max="99" type="primary" class="ml-2" />
        </div>
      </template>

      <div v-if="schedules.length === 0" class="empty-state">
        <el-empty :description="$t('msg.schedule.emptyDesc')" image-size="80" />
        <p class="empty-tip">{{ $t("msg.schedule.emptyTip") }}</p>
      </div>

      <div v-else class="schedule-items">
        <el-timeline>
          <el-timeline-item
            v-for="item in schedules"
            :key="item.id"
            :timestamp="item.startTime"
            :type="getPriorityType(item.priority)"
            placement="top"
            timestamp-class="timeline-time"
          >
            <el-card
              shadow="hover"
              class="schedule-item"
              :body-style="{ padding: '18px' }"
              border
            >
              <div
                class="schedule-content-wrapper"
                @click="openDialog('edit', item)"
              >
                <div class="schedule-main">
                  <div class="schedule-header">
                    <el-tag
                      :type="getTypeTag(item.type)"
                      size="small"
                      effect="dark"
                      class="mr-2"
                    >
                      {{ getTypeLabel(item.type) }}
                    </el-tag>

                    <span
                      class="title"
                      :class="{ completed: item.status === '已完成' }"
                    >
                      {{ item.title }}
                    </span>

                    <el-tag
                      :type="getStatusType(item.status)"
                      size="small"
                      class="ml-2"
                      effect="light"
                    >
                      {{ getStatusLabel(item.status) }}
                    </el-tag>
                  </div>

                  <div class="schedule-details">
                    <p class="content" v-if="item.content">
                      {{ item.content }}
                    </p>

                    <div class="meta-info">
                      <span v-if="item.location">
                        <el-icon color="#909399"><Location /></el-icon>
                        {{ item.location }}
                      </span>

                      <span v-if="item.endTime">
                        <el-icon color="#909399"><Timer /></el-icon>
                        {{ $t("msg.schedule.to") }}
                        {{ formatTime(item.endTime) }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="schedule-actions" @click.stop>
                  <el-button
                    type="primary"
                    link
                    icon="Edit"
                    @click="openDialog('edit', item)"
                    text
                  >
                    {{ $t("msg.schedule.actions.edit") }}
                  </el-button>

                  <el-button
                    type="danger"
                    link
                    icon="Delete"
                    @click="handleDelete(item)"
                    text
                  >
                    {{ $t("msg.schedule.actions.delete") }}
                  </el-button>
                </div>
              </div>
            </el-card>
          </el-timeline-item>
        </el-timeline>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="queryParams.pageNum"
          v-model:page-size="queryParams.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @size-change="handleSearch"
          @current-change="loadData"
          background
        />
      </div>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="
        action === 'add'
          ? $t('msg.schedule.dialog.addTitle')
          : $t('msg.schedule.dialog.editTitle')
      "
      v-model="dialogVisible"
      width="620px"
      @close="closeDialog"
      destroy-on-close
      border
      shadow="dialog"
      center
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="90px"
        size="default"
      >
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item :label="$t('msg.schedule.form.title')" prop="title">
              <el-input
                v-model="form.title"
                :placeholder="$t('msg.schedule.form.titlePlaceholder')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.schedule.form.type')" prop="type">
              <el-select
                v-model="form.type"
                :placeholder="$t('msg.schedule.form.select')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.schedule.type.medication')"
                  value="用药"
                />
                <el-option
                  :label="$t('msg.schedule.type.revisit')"
                  value="复诊"
                />
                <el-option
                  :label="$t('msg.schedule.type.exercise')"
                  value="运动"
                />
                <el-option
                  :label="$t('msg.schedule.type.rehab')"
                  value="康复"
                />
                <el-option
                  :label="$t('msg.schedule.type.training')"
                  value="培训"
                />
                <el-option
                  :label="$t('msg.schedule.type.other')"
                  value="其他"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.priority')"
              prop="priority"
            >
              <el-select
                v-model="form.priority"
                :placeholder="$t('msg.schedule.form.select')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.schedule.priority.urgent')"
                  value="紧急"
                />
                <el-option
                  :label="$t('msg.schedule.priority.high')"
                  value="高"
                />
                <el-option
                  :label="$t('msg.schedule.priority.medium')"
                  value="中"
                />
                <el-option
                  :label="$t('msg.schedule.priority.low')"
                  value="低"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.startTime')"
              prop="startTime"
            >
              <el-date-picker
                v-model="form.startTime"
                type="datetime"
                :placeholder="$t('msg.schedule.form.pickStart')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.endTime')"
              prop="endTime"
            >
              <el-date-picker
                v-model="form.endTime"
                type="datetime"
                :placeholder="$t('msg.schedule.form.pickEnd')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.schedule.form.status')" prop="status">
              <el-select v-model="form.status" style="width: 100%">
                <el-option
                  :label="$t('msg.schedule.status.todo')"
                  value="待办"
                />
                <el-option
                  :label="$t('msg.schedule.status.doing')"
                  value="进行中"
                />
                <el-option
                  :label="$t('msg.schedule.status.done')"
                  value="已完成"
                />
                <el-option
                  :label="$t('msg.schedule.status.canceled')"
                  value="已取消"
                />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.location')"
              prop="location"
            >
              <el-input
                v-model="form.location"
                :placeholder="$t('msg.schedule.form.locationPlaceholder')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.remindBefore')"
              prop="remindBefore"
            >
              <el-input-number
                v-model="form.remindBefore"
                :min="0"
                :step="5"
                style="width: 100%"
              />
              <span class="ml-2">{{ $t("msg.schedule.form.minutes") }}</span>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <el-form-item
              :label="$t('msg.schedule.form.repeatType')"
              prop="repeatType"
            >
              <el-select v-model="form.repeatType" style="width: 100%">
                <el-option
                  :label="$t('msg.schedule.form.repeatNone')"
                  value="无"
                />
                <el-option
                  :label="$t('msg.schedule.form.repeatDaily')"
                  value="每日"
                />
                <el-option
                  :label="$t('msg.schedule.form.repeatWeekly')"
                  value="每周"
                />
                <el-option
                  :label="$t('msg.schedule.form.repeatMonthly')"
                  value="每月"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('msg.schedule.form.content')" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :placeholder="$t('msg.schedule.form.contentPlaceholder')"
            :rows="3"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeDialog" plain>
          {{ $t("msg.universal.cancel") }}
        </el-button>
        <el-button type="primary" @click="onSubmit" :loading="submitLoading">
          {{ $t("msg.universal.confirm") }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus, Search, Location, Timer } from "@element-plus/icons-vue";
import api from "../api/api";
import dayjs from "dayjs";
import { useAllDataStore } from "@/stores";

// i18n
const { t, locale } = useI18n();

// 使用 store 获取用户信息
const store = useAllDataStore();
const currentUserId = computed(() => {
  return store.state.id || store.state.userId || null;
});

const isAdmin = computed(() => store.state.role === "超级管理员");
const loading = ref(false);
const submitLoading = ref(false);
const todayCount = ref(0);
// 日期时间区间绑定变量,日期时间区间绑定变量，初始为空数组
const dateTimeRange = ref([]);

// 筛选与分页,startTime/endTime 初始为空字符串，页面默认不传时间参数
const queryParams = reactive({
  userId: null,
  query: "",
  type: "",
  status: "",
  priority: "",
  startTime: "",
  endTime: "",
  pageNum: 1,
  pageSize: 10,
});

// 列表数据
const schedules = ref([]);
const total = ref(0);

// 表单相关
const dialogVisible = ref(false);
const action = ref("add");
const formRef = ref(null);
const form = reactive({
  id: null,
  userId: null,
  title: "",
  content: "",
  type: "其他",
  status: "待办",
  priority: "中",
  startTime: "",
  endTime: "",
  location: "",
  remindBefore: 15,
  repeatType: "无",
});

// 表单校验规则（语言切换时自动刷新）
const rules = computed(() => {
  // 显式依赖 locale，确保切语言时校验文案更新
  locale.value;
  return {
    title: [
      {
        required: true,
        message: t("msg.schedule.validate.titleRequired"),
        trigger: "blur",
      },
    ],
    startTime: [
      {
        required: true,
        message: t("msg.schedule.validate.startTimeRequired"),
        trigger: "change",
      },
    ],
    type: [
      {
        required: true,
        message: t("msg.schedule.validate.typeRequired"),
        trigger: "change",
      },
    ],
  };
});

//管理员下拉框选择用户
const userOptions = ref([]);
const userOptionsLoading = ref(false);
const userMap = ref({});

const onUserSelectVisibleChange = (visible) => {
  if (visible && userOptions.value.length === 0) {
    remoteSearchUser("");
  }
};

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
      return { value: u.id, label: `${u.username} (ID:${u.id})` };
    });

    userMap.value = { ...userMap.value, ...map };
    userOptions.value = opts;
  } catch (e) {
    console.error("加载用户列表失败", e);
  } finally {
    userOptionsLoading.value = false;
  }
};

// 保险：如果当前选中的 userId 不在 options 内，el-select 可能显示空白
const ensureUserOption = async (uid) => {
  if (!uid) return;
  if (userOptions.value.some((o) => o.value === uid)) return;

  try {
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 1,
      query: String(uid),
    });
    if (res.list && res.list.length > 0) {
      const u = res.list[0];
      userMap.value[u.id] = u.username;
      userOptions.value = [
        { value: u.id, label: `${u.username} (ID:${u.id})` },
        ...userOptions.value,
      ];
    } else {
      userOptions.value = [
        { value: uid, label: `ID:${uid}` },
        ...userOptions.value,
      ];
    }
  } catch (e) {
    userOptions.value = [
      { value: uid, label: `ID:${uid}` },
      ...userOptions.value,
    ];
  }
};
//重置筛选并刷新列表
const handleAdminUserChange = async (uid) => {
  if (!uid) return;

  await ensureUserOption(uid);

  // 切换用户时，避免沿用上一个用户的筛选条件
  queryParams.pageNum = 1;
  dateTimeRange.value = [];
  queryParams.startTime = "";
  queryParams.endTime = "";
  queryParams.query = "";
  queryParams.type = "";
  queryParams.status = "";
  queryParams.priority = "";

  // 如果正在打开弹窗，建议关闭（避免在 A 用户弹窗编辑，切到 B 用户）
  dialogVisible.value = false;

  loadData();
  getTodayCount();
};

const handleAdminUserClear = () => {
  // 清空后不请求接口，直接清空页面数据
  queryParams.userId = null;
  schedules.value = [];
  total.value = 0;
  todayCount.value = 0;
};

// === 把后端/存储的中文值映射为 i18n key，用于展示 ===
const TYPE_KEY_MAP = {
  用药: "medication",
  复诊: "revisit",
  运动: "exercise",
  康复: "rehab",
  培训: "training",
  其他: "other",
};
const STATUS_KEY_MAP = {
  待办: "todo",
  进行中: "doing",
  已完成: "done",
  已取消: "canceled",
};
const PRIORITY_KEY_MAP = {
  紧急: "urgent",
  高: "high",
  中: "medium",
  低: "low",
};

const getTypeLabel = (v) => {
  const k = TYPE_KEY_MAP[v];
  return k ? t(`msg.schedule.type.${k}`) : v || "";
};
const getStatusLabel = (v) => {
  const k = STATUS_KEY_MAP[v];
  return k ? t(`msg.schedule.status.${k}`) : v || "";
};
const getPriorityLabel = (v) => {
  const k = PRIORITY_KEY_MAP[v];
  return k ? t(`msg.schedule.priority.${k}`) : v || "";
};

// 给 queryParams 赋值时间参数（仅筛选时调用）
const setDateTimeParams = () => {
  if (dateTimeRange.value && dateTimeRange.value.length === 2) {
    queryParams.startTime = dateTimeRange.value[0];
    queryParams.endTime = dateTimeRange.value[1];
  } else {
    queryParams.startTime = "";
    queryParams.endTime = "";
  }
  console.log("筛选赋值时间参数：", {
    startTime: queryParams.startTime,
    endTime: queryParams.endTime,
  });
};

// 清空时间筛选条件
const clearDateTime = () => {
  dateTimeRange.value = [];
  queryParams.startTime = "";
  queryParams.endTime = "";
  queryParams.pageNum = 1;
  loadData();
  ElMessage.success(t("msg.schedule.message.timeCleared"));
};

// ============ 获取数据 ============
const loadData = () => {
  if (!queryParams.userId) {
    // 管理员：未选择用户时不提示，直接显示空列表
    if (isAdmin.value) {
      schedules.value = [];
      total.value = 0;
      return;
    }
    // 普通用户：保持原逻辑提示
    ElMessage.warning(t("msg.schedule.message.userMissing"));
    return;
  }
  loading.value = true;

  console.log(
    "请求参数(仅筛选有值才传)L",
    JSON.parse(JSON.stringify(queryParams))
  );

  api
    .getScheduleList(queryParams)
    .then((res) => {
      schedules.value = res.list || [];
      total.value = res.total || 0;
    })
    .catch((err) => {
      console.error(err);
      ElMessage.error(t("msg.schedule.message.fetchFail"));
    })
    .finally(() => {
      loading.value = false;
    });
};

const getTodayCount = () => {
  if (!queryParams.userId) return;
  api
    .getTodayScheduleCount({ userId: queryParams.userId })
    .then((res) => {
      todayCount.value = res || 0;
    })
    .catch((err) => {
      console.error(err);
    });
};

const handleSearch = () => {
  setDateTimeParams();
  queryParams.pageNum = 1;
  loadData();
  getTodayCount();
};

// 删除日程
const handleDelete = (item) => {
  ElMessageBox.confirm(
    t("msg.schedule.message.deleteConfirm", { title: item.title }),
    t("msg.schedule.message.deleteTitle"),
    {
      confirmButtonText: t("msg.schedule.actions.delete"),
      cancelButtonText: t("msg.universal.cancel"),
      type: "warning",
    }
  )
    .then(() => {
      api
        .deleteSchedule({ id: item.id })
        .then(() => {
          ElMessage.success(t("msg.schedule.message.deleteSuccess"));
          loadData();
          getTodayCount();
        })
        .catch(() => {
          ElMessage.error(t("msg.schedule.message.deleteFail"));
        });
    })
    .catch(() => {});
};

// ============ 表单操作 ============
const openDialog = (mode, item = null) => {
  action.value = mode;
  dialogVisible.value = true;

  Object.assign(form, {
    id: null,
    userId: queryParams.userId,
    title: "",
    content: "",
    type: "其他",
    status: "待办",
    priority: "中",
    startTime: dayjs().format("YYYY-MM-DD HH:00:00"),
    endTime: dayjs().add(1, "hour").format("YYYY-MM-DD HH:00:00"),
    location: "",
    remindBefore: 15,
    repeatType: "无",
  });

  if (mode === "edit" && item) {
    api.getScheduleDetail({ id: item.id }).then((res) => {
      Object.assign(form, res);
    });
  }
};

const closeDialog = () => {
  dialogVisible.value = false;
  formRef.value?.resetFields();
};

const onSubmit = () => {
  formRef.value?.validate((valid) => {
    if (!valid) return;

    if (form.endTime && dayjs(form.endTime).isBefore(dayjs(form.startTime))) {
      ElMessage.warning(t("msg.schedule.message.endBeforeStart"));
      return;
    }

    submitLoading.value = true;
    const apiCall =
      action.value === "add" ? api.addSchedule : api.updateSchedule;

    apiCall(form)
      .then(() => {
        ElMessage.success(
          action.value === "add"
            ? t("msg.schedule.message.addSuccess")
            : t("msg.schedule.message.updateSuccess")
        );
        dialogVisible.value = false;
        loadData();
        getTodayCount();
      })
      .catch((err) => {
        console.error(err);
        ElMessage.error(t("msg.schedule.message.opFail"));
      })
      .finally(() => {
        submitLoading.value = false;
      });
  });
};

const handleDateTimeChange = () => {
  setDateTimeParams();
  queryParams.pageNum = 1;
  loadData();
  getTodayCount();
  ElMessage.success(t("msg.schedule.message.timeApplied"));
};

const formatTime = (timeStr) => {
  if (!timeStr) return "";
  return dayjs(timeStr).format("HH:mm");
};

const getPriorityType = (priority) => {
  const map = {
    紧急: "danger",
    高: "danger",
    中: "warning",
    低: "success",
  };
  return map[priority] || "info";
};

const getTypeTag = (type) => {
  const map = {
    用药: "danger",
    复诊: "warning",
    运动: "success",
    培训: "",
    其他: "info",
  };
  return map[type] || "info";
};

const getStatusType = (status) => {
  const map = {
    待办: "primary",
    进行中: "warning",
    已完成: "success",
    已取消: "info",
  };
  return map[status] || "info";
};

// 生命周期
onMounted(async () => {
  let uid = currentUserId.value;

  if (!uid && store.state.userName) {
    try {
      const res = await api.getUserData({
        query: store.state.userName,
        pageNum: 1,
        pageSize: 1,
      });
      if (res.list && res.list.length > 0) {
        uid = res.list[0].id;
      }
    } catch (e) {
      console.error("获取当前用户信息失败", e);
    }
  }

  if (uid) {
    queryParams.userId = uid;

    // 管理员：保证下拉能显示 label，并预加载用户列表
    if (isAdmin.value) {
      await ensureUserOption(uid);
      remoteSearchUser(""); // 可选：预加载一批，打开下拉更顺滑
    }
    loadData();
    getTodayCount();
  } else {
    ElMessage.warning(t("msg.schedule.message.userNotFound"));
  }
});
</script>

<style scoped lang="less">
.page-schedule {
  /* 全局容器样式 */
  padding: 24px;
  background-color: #f2f4f7;
  min-height: calc(100vh - 48px);

  /* 顶部标题栏 */
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e8ebf2;

    .header-left {
      display: flex;
      align-items: center;
      .user-select {
        margin-left: 12px;
      }
      h2 {
        font-size: 20px;
        font-weight: 600;
        color: #1d2129;
        margin: 0;
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
    }
  }

  /* 筛选栏样式 */
  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #ffffff;
    padding: 16px 20px;
    border-radius: 12px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    gap: 12px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

    .date-nav {
      display: flex;
      align-items: center;
    }

    .filters {
      display: flex;
      gap: 12px;
    }
  }

  /* 日程列表卡片 */
  .schedule-list-card {
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid #e8ebf2;

    .card-header {
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: 600;
      color: #1d2129;
    }
  }

  /* 空状态样式 */
  .empty-state {
    text-align: center;
    padding: 60px 0;
  }

  .empty-tip {
    margin-top: 12px;
    color: #909399;
    font-size: 14px;
  }

  /* 时间轴样式 */
  .schedule-items {
    padding: 8px 0 20px;
  }

  /* 日程项卡片样式 */
  .schedule-item {
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 8px;
    border: 1px solid #f0f2f5;
    margin-bottom: 16px;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;
      border-color: #e6ebf5;

      .schedule-actions {
        opacity: 1;
      }
    }
  }

  .schedule-content-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
  }

  .schedule-main {
    flex: 1;
  }

  .schedule-header {
    display: flex;
    align-items: center;
    margin-bottom: 10px;
    flex-wrap: wrap;
    gap: 6px;

    .title {
      font-weight: 600;
      font-size: 16px;
      color: #1d2129;
      flex: 1;

      &.completed {
        text-decoration: line-through;
        color: #909399;
        font-weight: normal;
      }
    }
  }

  .content {
    color: #4e5969;
    font-size: 14px;
    margin: 0 0 10px 0;
    line-height: 1.6;
    word-break: break-all;
  }

  .meta-info {
    display: flex;
    gap: 20px;
    color: #909399;
    font-size: 13px;
    flex-wrap: wrap;

    span {
      display: flex;
      align-items: center;
      gap: 4px;
    }
  }

  /* 操作按钮 */
  .schedule-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.3s ease;
    margin-left: 12px;
  }

  /* 分页样式 */
  .pagination-container {
    margin-top: 24px;
    display: flex;
    justify-content: flex-end;
  }

  /* 间距样式 */
  .ml-2 {
    margin-left: 8px;
  }

  .mr-2 {
    margin-right: 8px;
  }

  /* ====== Element Plus / 第三方组件 deep 样式（集中放一起更清晰）====== */
  :deep(.el-timeline) {
    padding-left: 10px;
  }

  :deep(.timeline-time) {
    font-size: 12px;
    color: #909399;
    font-weight: 500;
  }

  :deep(.el-timeline-item__node) {
    width: 16px;
    height: 16px;
  }

  :deep(.schedule-actions .el-button) {
    padding: 0;
    font-size: 12px;
  }

  :deep(.el-pagination) {
    --el-pagination-text-color: #606266;
  }

  /* 弹窗样式优化 */
  :deep(.el-dialog) {
    border-radius: 12px;
  }

  :deep(.el-dialog__header) {
    padding: 18px 20px;
    border-bottom: 1px solid #f0f2f5;
  }

  :deep(.el-dialog__title) {
    font-size: 16px;
    font-weight: 600;
    color: #1d2129;
  }

  :deep(.el-dialog__body) {
    padding: 20px;
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input-number) {
    --el-input-number-input-width: 100%;
  }
}
</style>
