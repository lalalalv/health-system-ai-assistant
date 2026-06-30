<template>
  <div class="page-plan">
    <!-- 顶部操作栏 -->
    <div class="header">
      <h2>{{ $t("msg.sportManage.header.title") }}</h2>
      <!-- 仅管理员显示：用户下拉选择 -->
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
        :placeholder="$t('msg.vital.validate.userIdRequired')"
        style="width: 260px"
        @visible-change="onUserSelectVisibleChange"
        @change="handleAdminUserChange"
        @clear="handleAdminUserClear"
      >
        <el-option
          v-for="u in userOptions"
          :key="u.value"
          :label="u.label"
          :value="u.value"
        />
      </el-select>

      <el-button
        type="primary"
        :icon="Plus"
        @click="openDialog('add')"
        class="header-button"
      >
        {{ $t("msg.sportManage.header.addBtn") }}
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            "
          >
            <el-icon :size="24"><Timer /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ summary.totalDuration || 0
              }}<span class="unit">{{
                $t("msg.sportManage.unit.minute")
              }}</span>
            </div>
            <div class="stat-label">
              {{ $t("msg.sportManage.stat.totalDuration") }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            "
          >
            <el-icon :size="24"><TrendCharts /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ summary.totalCalories || 0
              }}<span class="unit">{{ $t("msg.sportManage.unit.kcal") }}</span>
            </div>
            <div class="stat-label">
              {{ $t("msg.sportManage.stat.totalCalories") }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            "
          >
            <el-icon :size="24"><List /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ summary.totalCount || 0
              }}<span class="unit">{{ $t("msg.sportManage.unit.times") }}</span>
            </div>
            <div class="stat-label">
              {{ $t("msg.sportManage.stat.totalCount") }}
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :md="6">
        <el-card shadow="hover" class="stat-card">
          <div
            class="stat-icon"
            style="
              background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            "
          >
            <el-icon :size="24"><Star /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ summary.favoriteType || $t("msg.sportManage.stat.none") }}
            </div>
            <div class="stat-label">
              {{ $t("msg.sportManage.stat.favorite") }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-input
        v-model="queryParams.query"
        :placeholder="$t('msg.sportManage.filter.typePlaceholder')"
        clearable
        style="width: 200px"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        :range-separator="$t('msg.sportManage.filter.rangeSeparator')"
        :start-placeholder="$t('msg.sportManage.filter.startPlaceholder')"
        :end-placeholder="$t('msg.sportManage.filter.endPlaceholder')"
        format="YYYY-MM-DD"
        value-format="YYYY-MM-DD"
        style="width: 280px; margin-left: 12px"
        @change="handleDateChange"
        clearable
      />
      <el-button type="primary" @click="handleSearch" style="margin-left: 12px">
        {{ $t("msg.sportManage.filter.searchBtn") }}
      </el-button>
      <el-button @click="resetSearch">{{
        $t("msg.sportManage.filter.resetBtn")
      }}</el-button>
    </div>

    <!-- 运动记录卡片列表 -->
    <el-row :gutter="20" class="cards" v-loading="loading">
      <el-col
        v-for="record in tableData"
        :key="record.id"
        :xs="24"
        :sm="12"
        :md="8"
        :lg="6"
      >
        <el-card shadow="hover" class="plan-card">
          <div class="card-header">
            <span class="plan-name">{{ record.exerciseType }}</span>
            <el-dropdown
              trigger="click"
              @command="(cmd) => handleCommand(record, cmd)"
            >
              <el-icon class="more-icon"><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="edit">{{
                    $t("msg.sportManage.card.dropdownEdit")
                  }}</el-dropdown-item>
                  <el-dropdown-item command="delete">{{
                    $t("msg.sportManage.card.dropdownDelete")
                  }}</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
          <div class="card-body">
            <div class="plan-info">
              <p>
                <el-icon><Timer /></el-icon>
                {{ $t("msg.sportManage.card.durationPrefix") }}
                {{ record.duration }}{{ $t("msg.sportManage.unit.minute") }}
              </p>
              <p>
                <el-icon><TrendCharts /></el-icon>
                {{ $t("msg.sportManage.card.caloriesPrefix") }}
                {{ record.caloriesBurned || 0
                }}{{ $t("msg.sportManage.unit.kcal") }}
              </p>
            </div>
            <div class="plan-info">
              <p>
                <el-icon><Location /></el-icon>
                {{ $t("msg.sportManage.card.distancePrefix") }}
                {{ record.distance || 0 }}{{ $t("msg.sportManage.unit.km") }}
              </p>
              <p>
                <el-tag :type="getIntensityType(record.intensity)" size="small">
                  {{ record.intensity
                  }}{{ $t("msg.sportManage.card.intensitySuffix") }}
                </el-tag>
              </p>
            </div>
            <div class="plan-meta">
              <span>{{ formatDateTime(record.startTime) }}</span>
            </div>
            <p class="plan-notes" v-if="record.notes">{{ record.notes }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 空状态 -->
    <el-empty
      v-if="!loading && tableData.length === 0"
      :description="$t('msg.sportManage.empty.description')"
    />

    <!-- 分页 -->
    <div class="pagination-container" v-if="total > 0">
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[8, 16, 24, 32]"
        layout="total, sizes, prev, pager, next"
        @size-change="loadData"
        @current-change="loadData"
        background
      />
    </div>

    <!-- 图表区域 -->
    <div class="chart-wrapper">
      <h3>{{ $t("msg.sportManage.chart.title") }}</h3>
      <div ref="chartRef" class="chart-container"></div>
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="
        action === 'add'
          ? $t('msg.sportManage.dialog.addTitle')
          : $t('msg.sportManage.dialog.editTitle')
      "
      v-model="dialogVisible"
      width="600px"
      @close="closeDialog"
      destroy-on-close
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.exerciseTypeLabel')"
              prop="exerciseType"
            >
              <el-select
                v-model="form.exerciseType"
                :placeholder="
                  $t('msg.sportManage.dialog.exerciseTypePlaceholder')
                "
                style="width: 100%"
              >
                <el-option label="跑步" value="跑步" />
                <el-option label="游泳" value="游泳" />
                <el-option label="骑行" value="骑行" />
                <el-option label="瑜伽" value="瑜伽" />
                <el-option label="健身" value="健身" />
                <el-option label="步行" value="步行" />
                <el-option label="篮球" value="篮球" />
                <el-option label="足球" value="足球" />
                <el-option label="其他" value="其他" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.intensityLabel')"
              prop="intensity"
            >
              <el-select
                v-model="form.intensity"
                :placeholder="$t('msg.sportManage.dialog.intensityPlaceholder')"
                style="width: 100%"
              >
                <el-option label="低" value="低" />
                <el-option label="中" value="中" />
                <el-option label="高" value="高" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.startTimeLabel')"
              prop="startTime"
            >
              <el-date-picker
                v-model="form.startTime"
                type="datetime"
                :placeholder="$t('msg.sportManage.dialog.startTimePlaceholder')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.endTimeLabel')"
              prop="endTime"
            >
              <el-date-picker
                v-model="form.endTime"
                type="datetime"
                :placeholder="$t('msg.sportManage.dialog.endTimePlaceholder')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.durationLabel')"
              prop="duration"
            >
              <el-input-number
                v-model="form.duration"
                :min="1"
                :max="600"
                :placeholder="$t('msg.sportManage.dialog.durationPlaceholder')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sportManage.dialog.caloriesLabel')">
              <el-input-number
                v-model="form.caloriesBurned"
                :min="0"
                :max="5000"
                :placeholder="$t('msg.sportManage.dialog.caloriesPlaceholder')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sportManage.dialog.distanceLabel')">
              <el-input-number
                v-model="form.distance"
                :min="0"
                :max="200"
                :precision="2"
                :placeholder="$t('msg.sportManage.dialog.distancePlaceholder')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sportManage.dialog.heartRateAvgLabel')"
            >
              <el-input-number
                v-model="form.heartRateAvg"
                :min="40"
                :max="220"
                :placeholder="
                  $t('msg.sportManage.dialog.heartRateAvgPlaceholder')
                "
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('msg.sportManage.dialog.notesLabel')">
          <el-input
            v-model="form.notes"
            type="textarea"
            :placeholder="$t('msg.sportManage.dialog.notesPlaceholder')"
            :rows="2"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="closeDialog">{{
          $t("msg.sportManage.dialog.cancel")
        }}</el-button>
        <el-button type="primary" @click="onSubmit" :loading="submitLoading">{{
          $t("msg.sportManage.dialog.confirm")
        }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  watch,
  onBeforeUnmount,
  computed,
} from "vue";

import { ElMessage, ElMessageBox } from "element-plus";
import {
  Plus,
  Timer,
  TrendCharts,
  List,
  Star,
  Search,
  Location,
  MoreFilled,
} from "@element-plus/icons-vue";
import { Pie } from "@antv/g2plot";
import api from "@/api/api";
import { useCurrentUserId } from "@/composables/useCurrentUserId";
import dayjs from "dayjs";
import { useI18n } from "vue-i18n";
import { useAllDataStore } from "@/stores";

const { t } = useI18n();
// 当前用户
const store = useAllDataStore();
// 获取当前用户ID
const { userId, me, fetchMe } = useCurrentUserId();

// 加载状态
const loading = ref(false);
const submitLoading = ref(false);

// 数据
const tableData = ref([]);
const total = ref(0);
const chartRef = ref(null);
let chartInstance = null;

// 统计数据
const summary = ref({
  totalDuration: 0,
  totalCalories: 0,
  totalCount: 0,
  favoriteType: "",
});

// 查询参数
const queryParams = reactive({
  userId: null,
  query: "",
  startTime: "",
  endTime: "",
  pageNum: 1,
  pageSize: 8,
});

const dateRange = ref([]);

// 对话框 & 表单
const dialogVisible = ref(false);
const action = ref("add");
const formRef = ref(null);
const form = reactive({
  id: null,
  userId: null,
  exerciseType: "",
  duration: 30,
  intensity: "中",
  caloriesBurned: null,
  startTime: "",
  endTime: "",
  distance: null,
  heartRateAvg: null,
  notes: "",
});

const rules = {
  exerciseType: [
    {
      required: true,
      message: t("msg.sportManage.validate.exerciseTypeRequired"),
      trigger: "change",
    },
  ],
  intensity: [
    {
      required: true,
      message: t("msg.sportManage.validate.intensityRequired"),
      trigger: "change",
    },
  ],
  duration: [
    {
      required: true,
      type: "number",
      message: t("msg.sportManage.validate.durationRequired"),
      trigger: "change",
    },
  ],
  startTime: [
    {
      required: true,
      message: t("msg.sportManage.validate.startTimeRequired"),
      trigger: "change",
    },
  ],
  endTime: [
    {
      required: true,
      message: t("msg.sportManage.validate.endTimeRequired"),
      trigger: "change",
    },
  ],
};

// 管理员判断
const isAdmin = computed(() => store.state.role === "超级管理员");

// 下拉用户数据（管理员切换查看用）
const userOptions = ref([]);
const userOptionsLoading = ref(false);

// 可选：记录 userId -> username（以后你想用就用）
const userMap = ref({});

// 打开下拉时再加载，避免首屏就请求一堆
const onUserSelectVisibleChange = (visible) => {
  if (visible && userOptions.value.length === 0) {
    remoteSearchUser("");
  }
};

// 远程搜索用户列表
const remoteSearchUser = async (keyword) => {
  userOptionsLoading.value = true;
  try {
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 50,
      query: keyword || "",
    });

    const map = {};
    const opts = (res?.list || []).map((u) => {
      const idNum = Number(u.id);
      map[idNum] = u.username;
      return { value: idNum, label: `${u.username} (ID:${idNum})` };
    });

    userMap.value = { ...userMap.value, ...map };
    userOptions.value = opts;
  } catch (e) {
    console.error("加载用户列表失败", e);
  } finally {
    userOptionsLoading.value = false;
  }
};

// 确保“当前选中 userId”在下拉里能显示 label
// ✅ 这里不要再用 query=uid 去查用户名做强依赖（很多后端 query 是按用户名搜，未必能按ID搜）
// ✅ 初始化直接用 me.value.username 就能保证显示正确
const ensureUserOption = async (uid) => {
  const uidNum = Number(uid);
  if (!uidNum) return;

  if (userOptions.value.some((o) => Number(o.value) === uidNum)) return;

  // 1) 如果是当前登录用户，用 me 直接补齐 label（最稳）
  if (me.value && Number(me.value.id) === uidNum) {
    const label = `${me.value.username} (ID:${uidNum})`;
    userOptions.value = [
      { value: uidNum, label },
      ...userOptions.value.filter((o) => Number(o.value) !== uidNum),
    ];
    userMap.value[uidNum] = me.value.username;
    return;
  }

  // 2) 其他情况：兜底显示 ID（不会再出现只显示裸数字的情况）
  userOptions.value = [
    { value: uidNum, label: `ID:${uidNum}` },
    ...userOptions.value.filter((o) => Number(o.value) !== uidNum),
  ];
};

// 管理员切换用户：重置筛选并刷新数据
const handleAdminUserChange = async (uid) => {
  const uidNum = Number(uid);
  if (!uidNum) return;

  await ensureUserOption(uidNum);

  queryParams.userId = uidNum;
  queryParams.pageNum = 1;
  queryParams.query = "";
  queryParams.startTime = "";
  queryParams.endTime = "";
  dateRange.value = [];

  dialogVisible.value = false;

  loadData();
  loadSummary();
};

// ✅ 建议“清空”回到管理员自己，而不是清空页面（更符合使用习惯）
const handleAdminUserClear = async () => {
  const selfId = Number(me.value?.id || userId.value);
  if (!selfId) {
    // 实在拿不到再清空
    queryParams.userId = null;
    tableData.value = [];
    total.value = 0;
    return;
  }

  await ensureUserOption(selfId);
  queryParams.userId = selfId;

  queryParams.pageNum = 1;
  queryParams.query = "";
  queryParams.startTime = "";
  queryParams.endTime = "";
  dateRange.value = [];

  loadData();
  loadSummary();
};

// 工具函数
const formatDateTime = (dateStr) => {
  if (!dateStr) return t("msg.sportManage.common.placeholder");
  return dayjs(dateStr).format("MM-DD HH:mm");
};

const getIntensityType = (intensity) => {
  const map = { 低: "success", 中: "warning", 高: "danger" };
  return map[intensity] || "info";
};

// 加载数据
async function loadData() {
  if (!queryParams.userId) return;

  loading.value = true;
  try {
    const res = await api.getExerciseList(queryParams);
    tableData.value = res?.list || [];
    total.value = res?.total || 0;
  } catch (err) {
    console.error(err);
    ElMessage.error(t("msg.sportManage.message.loadFail"));
  } finally {
    loading.value = false;
  }
}

// 加载统计数据
async function loadSummary() {
  if (!queryParams.userId) return;

  try {
    const res = await api.getExerciseSummary({ userId: queryParams.userId });
    if (res) {
      summary.value = {
        totalDuration: res.totalDuration || 0,
        totalCalories: res.totalCalories || 0,
        totalCount: res.totalCount || 0,
        favoriteType: res.favoriteType || t("msg.sportManage.stat.none"),
      };
    }
  } catch (err) {
    console.error(err);
  }
}

// 搜索处理
function handleSearch() {
  queryParams.pageNum = 1;
  loadData();
}

function handleDateChange() {
  if (dateRange.value && dateRange.value.length === 2) {
    queryParams.startTime = dateRange.value[0] + " 00:00:00";
    queryParams.endTime = dateRange.value[1] + " 23:59:59";
  } else {
    queryParams.startTime = "";
    queryParams.endTime = "";
  }
  handleSearch();
}

function resetSearch() {
  queryParams.query = "";
  queryParams.startTime = "";
  queryParams.endTime = "";
  dateRange.value = [];
  queryParams.pageNum = 1;
  loadData();
}

// 对话框操作
function openDialog(mode, record = null) {
  action.value = mode;

  // 重置表单
  Object.assign(form, {
    id: null,
    userId: queryParams.userId,
    exerciseType: "",
    duration: 30,
    intensity: "中",
    caloriesBurned: null,
    startTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    endTime: dayjs().add(30, "minute").format("YYYY-MM-DD HH:mm:ss"),
    distance: null,
    heartRateAvg: null,
    notes: "",
  });

  if (mode === "edit" && record) {
    // 获取详情
    api.getExerciseById(record.id).then((res) => {
      if (res) {
        Object.assign(form, res);
      }
    });
  }

  dialogVisible.value = true;
}

function closeDialog() {
  formRef.value?.resetFields();
  dialogVisible.value = false;
}

async function onSubmit() {
  formRef.value?.validate(async (valid) => {
    if (!valid) return;

    // 验证时间逻辑
    if (dayjs(form.endTime).isBefore(dayjs(form.startTime))) {
      ElMessage.warning(t("msg.sportManage.validate.endBeforeStart"));
      return;
    }

    // 自动计算时长
    if (form.startTime && form.endTime) {
      const duration = dayjs(form.endTime).diff(
        dayjs(form.startTime),
        "minute"
      );
      if (duration > 0) {
        form.duration = duration;
      }
    }

    submitLoading.value = true;
    try {
      if (action.value === "add") {
        await api.addExercise(form);
        ElMessage.success(t("msg.sportManage.message.addSuccess"));
      } else {
        await api.updateExercise(form);
        ElMessage.success(t("msg.sportManage.message.updateSuccess"));
      }
      closeDialog();
      loadData();
      loadSummary();
    } catch (err) {
      console.error(err);
      ElMessage.error(t("msg.sportManage.message.operationFail"));
    } finally {
      submitLoading.value = false;
    }
  });
}

async function handleCommand(record, command) {
  if (command === "edit") {
    openDialog("edit", record);
  } else if (command === "delete") {
    try {
      await ElMessageBox.confirm(
        t("msg.sportManage.message.deleteConfirm"),
        t("msg.sportManage.message.deleteConfirmTitle"),
        {
          confirmButtonText: t("msg.sportManage.message.deleteConfirmBtn"),
          cancelButtonText: t("msg.sportManage.dialog.cancel"),
          type: "warning",
        }
      );
      await api.deleteExercise(record.id);
      ElMessage.success(t("msg.sportManage.message.deleteSuccess"));
      loadData();
      loadSummary();
    } catch (err) {
      if (err !== "cancel") {
        ElMessage.error(t("msg.sportManage.message.deleteFail"));
      }
    }
  }
}

// 渲染 / 更新饼图
function renderChart() {
  if (!chartRef.value) return;

  // 按运动类型统计次数
  const typeCount = {};
  tableData.value.forEach((record) => {
    const type = record.exerciseType || "其他";
    typeCount[type] = (typeCount[type] || 0) + 1;
  });

  const data = Object.entries(typeCount).map(([type, value]) => ({
    type,
    value,
  }));

  // 如果没有数据，显示占位
  if (data.length === 0) {
    data.push({ type: "暂无数据", value: 1 });
  }

  // 运动类型对应的颜色配置
  const colorMap = {
    跑步: "#5B8FF9",
    游泳: "#5AD8A6",
    骑行: "#F6BD16",
    瑜伽: "#E86452",
    健身: "#6DC8EC",
    步行: "#945FB9",
    篮球: "#FF9845",
    足球: "#1E9493",
    其他: "#FF99C3",
    暂无数据: "#BFBFBF",
  };

  const chartConfig = {
    data,
    angleField: "value",
    colorField: "type",
    color: ({ type }) => colorMap[type] || "#5B8FF9",
    radius: 0.85,
    innerRadius: 0.55,
    legend: {
      position: "right",
      layout: "vertical",
      itemName: {
        style: {
          fontSize: 14,
          fill: "#303133",
          fontWeight: 500,
        },
      },
      itemValue: {
        formatter: (text, item) => {
          const target = data.find((d) => d.type === item.value);
          return target
            ? `${target.value}${t("msg.sportManage.unit.times")}`
            : "";
        },
        style: {
          fontSize: 14,
          fill: "#909399",
        },
      },
      marker: {
        symbol: "circle",
        style: {
          r: 6,
        },
      },
      itemSpacing: 12,
    },
    label: {
      type: "outer",
      content: ({ type, value, percent }) => {
        if (type === "暂无数据") return "";
        return `${type}\n${(percent * 100).toFixed(0)}%`;
      },
      style: {
        fontSize: 12,
        fill: "#606266",
        textAlign: "center",
        lineHeight: 18,
      },
      labelLine: {
        style: {
          stroke: "#d9d9d9",
          lineWidth: 1,
        },
        length: 15,
        length2: 10,
      },
    },
    statistic: {
      title: {
        content: t("msg.sportManage.chart.statisticTitle"),
        style: {
          fontSize: 14,
          color: "#909399",
          textAlign: "center",
        },
        offsetY: -10,
      },
      content: {
        content: `${tableData.value.length}${t("msg.sportManage.unit.times")}`,
        style: {
          fontSize: 28,
          fontWeight: "bold",
          color: "#303133",
          textAlign: "center",
        },
        offsetY: 10,
      },
    },
    tooltip: {
      formatter: (datum) => ({
        name: datum.type,
        value: `${datum.value}${t("msg.sportManage.unit.times")} (${(
          (datum.value / tableData.value.length) *
          100
        ).toFixed(1)}%)`,
      }),
    },
    interactions: [{ type: "element-active" }, { type: "pie-legend-active" }],
    animation: {
      appear: {
        animation: "wave-in",
        duration: 800,
      },
    },
    pieStyle: {
      lineWidth: 2,
      stroke: "#fff",
    },
    state: {
      active: {
        style: {
          lineWidth: 3,
          stroke: "#fff",
          shadowBlur: 10,
          shadowColor: "rgba(0, 0, 0, 0.2)",
        },
      },
    },
  };

  if (!chartInstance) {
    chartInstance = new Pie(chartRef.value, chartConfig);
    chartInstance.render();
  } else {
    chartInstance.update(chartConfig);
  }
}

watch(
  tableData,
  () => {
    renderChart();
  },
  { deep: true }
);

// 初始化
onMounted(async () => {
  const meData = await fetchMe(); // 会把 me.value 和 userId.value 都填好
  if (!meData) return;

  const uid = Number(meData.id);
  if (!uid) return;

  // 默认查看自己
  queryParams.userId = uid;

  // 管理员：初始化就补齐“自己”的 option，这样不会显示裸数字
  if (isAdmin.value) {
    await ensureUserOption(uid);
    // 可选：预加载第一页用户，打开下拉更顺滑；不想首屏请求就注释掉
    // remoteSearchUser("");
  }

  loadData();
  loadSummary();
});
onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>

<style scoped lang="less">
.page-plan {
  padding: 16px;
  background: #f5f7fa;
  min-height: 100%;
}

.header {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  .user-select {
    margin-left: 24px;
  }
  .header-button {
    margin-left: 24px;
  }
}

.header h2 {
  margin: 0;
  color: #303133;
}

// 统计卡片
.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 16px;

  :deep(.el-card__body) {
    display: flex;
    align-items: center;
    padding: 16px;
    width: 100%;
  }
}

.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;

  .unit {
    font-size: 14px;
    font-weight: normal;
    color: #909399;
    margin-left: 4px;
  }
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

// 筛选栏
.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
}

// 卡片列表
.cards {
  margin-bottom: 16px;
}

.plan-card {
  position: relative;
  margin-bottom: 16px;
  transition: transform 0.3s;

  &:hover {
    transform: translateY(-4px);
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.plan-name {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.more-icon {
  cursor: pointer;
  color: #909399;

  &:hover {
    color: #409eff;
  }
}

.card-body {
  padding-bottom: 8px;
}

.plan-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;

  p {
    margin: 0;
    font-size: 14px;
    color: #606266;
    display: flex;
    align-items: center;

    .el-icon {
      margin-right: 4px;
      color: #409eff;
    }
  }
}

.plan-meta {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid #ebeef5;
}

.plan-notes {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

// 分页
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 16px;
  background: #fff;
  border-radius: 8px;
  margin-bottom: 16px;
}

// 图表区域
.chart-wrapper {
  background: #fff;
  padding: 20px;
  border-radius: 8px;

  h3 {
    margin: 0 0 16px 0;
    color: #303133;
  }
}

.chart-container {
  height: 300px;
}
</style>
