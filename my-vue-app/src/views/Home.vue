<template>
  <div class="dashboard-container">
    <!-- 用户信息 -->
    <el-card class="user-card" style="height: 150px">
      <div class="user-info">
        <img :src="userImg" class="avatar" />
        <div class="user-details">
          <h2>{{ userName }}</h2>
          <div class="login-info">
            <p>
              <span class="label">{{
                $t("msg.vital.userCard.lastLoginTimeLabel")
              }}</span>
              ><span class="value">{{ loginTime }}</span>
            </p>
            <p>
              <span class="label">{{
                $t("msg.vital.userCard.lastLoginPlaceLabel")
              }}</span>
              <span class="value">{{
                $t("msg.vital.userCard.lastLoginPlaceValue")
              }}</span>
            </p>
          </div>
        </div>
      </div>
    </el-card>
    <div class="content-container">
      <div v-if="isSuperVise">
        <!-- 筛选条件 -->
        <el-card class="filter-card">
          <div class="filter-form">
            <el-input
              v-model="searchForm.userId"
              :placeholder="$t('msg.vital.filter.userIdPlaceholder')"
              style="width: 180px"
              clearable
            />
            <el-input
              v-model="searchForm.note"
              :placeholder="$t('msg.vital.filter.notePlaceholder')"
              style="width: 240px; margin-left: 16px"
              clearable
            />
            <el-button
              type="primary"
              @click="onSearch"
              style="margin-left: 16px"
            >
              {{ $t("msg.vital.filter.searchBtn") }}
            </el-button>
            <el-button @click="onReset" style="margin-left: 8px">
              {{ $t("msg.vital.filter.resetBtn") }}
            </el-button>
          </div>
        </el-card>

        <!-- 操作按钮 -->
        <div class="actions">
          <el-button type="success" @click="openAddDialog">
            {{ $t("msg.vital.table.addBtn") }}</el-button
          >
        </div>

        <!-- 列表 -->
        <el-card class="data-table">
          <div class="table-title">{{ $t("msg.vital.table.title") }}</div>
          <el-table :data="tableData" stripe style="width: 100%">
            <el-table-column
              v-for="col in tableColumns"
              :key="col.prop"
              :prop="col.prop"
              :label="col.label"
              :min-width="col.minWidth"
            />
            <el-table-column
              :label="$t('msg.vital.table.actions.label')"
              min-width="220"
            >
              <template #default="{ row }">
                <div class="button-group">
                  <el-button
                    v-for="btn in actionButtons"
                    :key="btn"
                    :type="btn === 'view' ? 'primary' : 'success'"
                    size="small"
                    @click="
                      btn === 'view' ? openViewDialog(row) : openEditDialog(row)
                    "
                  >
                    {{
                      btn === "view"
                        ? $t("msg.vital.table.actions.view")
                        : $t("msg.vital.table.actions.edit")
                    }}
                  </el-button>
                  <el-button
                    type="danger"
                    size="small"
                    @click="confirmDelete(row.id)"
                  >
                    {{ $t("msg.vital.table.actions.delete") }}
                  </el-button>
                </div>
              </template>
            </el-table-column>
          </el-table>
          <div class="pagination-wrap">
            <el-pagination
              background
              :current-page="pageNum"
              :page-size="pageSize"
              :total="total"
              :page-sizes="[10, 20, 50, 100]"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />
          </div>
        </el-card>

        <!-- 新增弹窗 -->
        <el-dialog
          :title="$t('msg.vital.addDialog.title')"
          v-model="addDialogVisible"
          width="520px"
          @close="resetAddForm"
        >
          <el-form
            ref="addFormRef"
            :model="addForm"
            :rules="addRules"
            label-width="120px"
          >
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.userId')"
              prop="userId"
            >
              <el-select
                v-model="addForm.userId"
                filterable
                clearable
                style="width: 100%"
                :placeholder="$t('msg.vital.addDialog.userIdSelectPlaceholder')"
              >
                <el-option
                  v-for="opt in userOptions"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
            </el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.heartRate')"
              prop="heartRate"
              ><el-input-number
                v-model="addForm.heartRate"
                :min="0"
                style="width: 100%"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.systolic')"
              prop="bloodPressureSystolic"
              ><el-input-number
                v-model="addForm.bloodPressureSystolic"
                :min="0"
                style="width: 100%"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.diastolic')"
              prop="bloodPressureDiastolic"
              ><el-input-number
                v-model="addForm.bloodPressureDiastolic"
                :min="0"
                style="width: 100%"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.spo2')"
              prop="bloodOxygen"
              ><el-input-number
                v-model="addForm.bloodOxygen"
                :min="0.1"
                :max="99.9"
                :step="0.1"
                :precision="1"
                style="width: 100%"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.temperature')"
              prop="bodyTemperature"
              ><el-input-number
                v-model="addForm.bodyTemperature"
                :min="30.1"
                :max="44.9"
                :step="0.01"
                :precision="2"
                style="width: 100%"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.recordTime')"
              prop="recordTime"
              ><el-date-picker
                v-model="addForm.recordTime"
                type="datetime"
                :placeholder="$t('msg.vital.addDialog.timePlaceholder')"
                style="width: 100%"
                value-format="YYYY-MM-DD HH:mm:ss"
            /></el-form-item>
            <el-form-item
              :label="$t('msg.vital.addDialog.labels.note')"
              prop="note"
              ><el-input
                v-model="addForm.note"
                :placeholder="$t('msg.vital.addDialog.notePlaceholder')"
            /></el-form-item>
          </el-form>
          <template #footer>
            <el-button @click="addDialogVisible = false">
              {{ $t("msg.vital.addDialog.cancel") }}</el-button
            >
            <el-button type="primary" @click="submitAdd">
              {{ $t("msg.vital.addDialog.save") }}</el-button
            >
          </template>
        </el-dialog>

        <!-- 查看/编辑弹窗 -->
        <el-dialog
          :title="
            dialogMode === 'view'
              ? $t('msg.vital.editDialog.titleView')
              : $t('msg.vital.editDialog.titleEdit')
          "
          v-model="editDialogVisible"
          width="920px"
          @close="resetEditForm"
        >
          <div class="edit-dialog-body">
            <!-- 左侧：切换 + 内容 -->
            <div class="edit-left">
              <!-- 切换条 -->
              <div class="left-toolbar">
                <el-segmented
                  v-model="leftViewMode"
                  :options="leftViewOptions"
                />
              </div>

              <!-- 卡片视图：像普通用户那样看（只读） -->
              <div
                v-if="leftViewMode === 'cards'"
                class="vs-page vs-page--dialog"
              >
                <div class="vs-page-header">
                  <div class="vs-title">
                    {{ t("msg.vital.mine.recordId") }}: {{ editForm.id }}
                  </div>
                  <div class="vs-sub">
                    {{ t("msg.vital.addDialog.labels.userId") }}:
                    {{ editForm.userId }}
                  </div>
                </div>

                <div class="vs-grid">
                  <el-card
                    class="metric-card metric-card-view-edit"
                    shadow="hover"
                  >
                    <div class="metric-top">
                      <span class="metric-name">{{
                        t("msg.vital.addDialog.labels.heartRate")
                      }}</span>
                      <span class="metric-value">{{ editForm.heartRate }}</span>
                    </div>
                    <div class="metric-foot">
                      <span class="foot-time">{{ editForm.recordTime }}</span>
                      <span class="foot-note">{{ editForm.note || "" }}</span>
                    </div>
                  </el-card>

                  <el-card
                    class="metric-card metric-card-view-edit"
                    shadow="hover"
                  >
                    <div class="metric-top">
                      <span class="metric-name">{{
                        t("msg.vital.addDialog.labels.systolic")
                      }}</span>
                      <span class="metric-value">{{
                        editForm.bloodPressureSystolic
                      }}</span>
                    </div>
                    <div class="metric-foot">
                      <span class="foot-time">{{ editForm.recordTime }}</span>
                      <span class="foot-note">{{ editForm.note || "" }}</span>
                    </div>
                  </el-card>

                  <el-card
                    class="metric-card metric-card-view-edit"
                    shadow="hover"
                  >
                    <div class="metric-top">
                      <span class="metric-name">{{
                        t("msg.vital.addDialog.labels.diastolic")
                      }}</span>
                      <span class="metric-value">{{
                        editForm.bloodPressureDiastolic
                      }}</span>
                    </div>
                    <div class="metric-foot">
                      <span class="foot-time">{{ editForm.recordTime }}</span>
                      <span class="foot-note">{{ editForm.note || "" }}</span>
                    </div>
                  </el-card>

                  <el-card
                    class="metric-card metric-card-view-edit"
                    shadow="hover"
                  >
                    <div class="metric-top">
                      <span class="metric-name">{{
                        t("msg.vital.addDialog.labels.spo2")
                      }}</span>
                      <span class="metric-value">{{
                        editForm.bloodOxygen
                      }}</span>
                    </div>
                    <div class="metric-foot">
                      <span class="foot-time">{{ editForm.recordTime }}</span>
                      <span class="foot-note">{{ editForm.note || "" }}</span>
                    </div>
                  </el-card>

                  <el-card
                    class="metric-card metric-card-view-edit"
                    shadow="hover"
                  >
                    <div class="metric-top">
                      <span class="metric-name">{{
                        t("msg.vital.addDialog.labels.temperature")
                      }}</span>
                      <span class="metric-value">{{
                        editForm.bodyTemperature
                      }}</span>
                    </div>
                    <div class="metric-foot">
                      <span class="foot-time">{{ editForm.recordTime }}</span>
                      <span class="foot-note">{{ editForm.note || "" }}</span>
                    </div>
                  </el-card>
                </div>
              </div>

              <!-- 表单视图：编辑模式用 -->
              <el-form
                v-else
                ref="editFormRef"
                :model="editForm"
                :rules="editRules"
                label-width="120px"
                class="edit-form"
              >
                <el-form-item label="ID">
                  <el-input-number
                    v-model="editForm.id"
                    :min="1"
                    style="width: 100%"
                    disabled
                  />
                </el-form-item>

                <el-form-item :label="$t('msg.vital.addDialog.labels.userId')">
                  <el-input-number
                    v-model="editForm.userId"
                    :min="1"
                    style="width: 100%"
                    disabled
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.heartRate')"
                  prop="heartRate"
                >
                  <el-input-number
                    v-model="editForm.heartRate"
                    :min="0"
                    style="width: 100%"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.systolic')"
                  prop="bloodPressureSystolic"
                >
                  <el-input-number
                    v-model="editForm.bloodPressureSystolic"
                    :min="0"
                    style="width: 100%"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.diastolic')"
                  prop="bloodPressureDiastolic"
                >
                  <el-input-number
                    v-model="editForm.bloodPressureDiastolic"
                    :min="0"
                    style="width: 100%"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.spo2')"
                  prop="bloodOxygen"
                >
                  <el-input-number
                    v-model="editForm.bloodOxygen"
                    :min="0.1"
                    :max="99.9"
                    :step="0.1"
                    :precision="1"
                    style="width: 100%"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.temperature')"
                  prop="bodyTemperature"
                >
                  <el-input-number
                    v-model="editForm.bodyTemperature"
                    :min="30.1"
                    :max="44.9"
                    :step="0.01"
                    :precision="2"
                    style="width: 100%"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.recordTime')"
                  prop="recordTime"
                >
                  <el-date-picker
                    v-model="editForm.recordTime"
                    type="datetime"
                    :placeholder="$t('msg.vital.addDialog.timePlaceholder')"
                    style="width: 100%"
                    value-format="YYYY-MM-DD HH:mm:ss"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>

                <el-form-item
                  :label="$t('msg.vital.addDialog.labels.note')"
                  prop="note"
                >
                  <el-input
                    v-model="editForm.note"
                    :disabled="dialogMode === 'view'"
                  />
                </el-form-item>
              </el-form>
            </div>

            <!-- 右侧：雷达图（你原样保留） -->
            <div class="edit-radar">
              <div class="radar-title">
                {{ $t("msg.vital.editDialog.radarTitle") }}
              </div>
              <div ref="radarRef" class="radar-chart"></div>
            </div>
          </div>

          <template #footer>
            <el-button @click="editDialogVisible = false">
              {{
                dialogMode === "view"
                  ? $t("msg.vital.editDialog.close")
                  : $t("msg.vital.editDialog.cancel")
              }}
            </el-button>
            <el-button
              v-if="dialogMode === 'edit'"
              type="primary"
              @click="submitEdit"
            >
              {{ $t("msg.vital.editDialog.save") }}
            </el-button>
          </template>
        </el-dialog>
      </div>
      <div v-else>
        <!-- 普通用户：体征数据可视化 -->
        <el-skeleton v-if="loadingMyVitals" animated :rows="10" />

        <template v-else-if="myVitalCards.length">
          <!-- 最新体征统计卡片 -->
          <el-row :gutter="16" class="vital-stat-cards">
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card heart-rate">
                <div class="stat-icon">❤️</div>
                <div class="stat-value">{{ latestVital.heartRate || '--' }}</div>
                <div class="stat-label">{{ t("msg.vital.addDialog.labels.heartRate") }}</div>
                <div class="stat-unit">次/分</div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card systolic">
                <div class="stat-icon">🩸</div>
                <div class="stat-value">{{ latestVital.bloodPressureSystolic || '--' }}</div>
                <div class="stat-label">{{ t("msg.vital.addDialog.labels.systolic") }}</div>
                <div class="stat-unit">mmHg</div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card diastolic">
                <div class="stat-icon">💉</div>
                <div class="stat-value">{{ latestVital.bloodPressureDiastolic || '--' }}</div>
                <div class="stat-label">{{ t("msg.vital.addDialog.labels.diastolic") }}</div>
                <div class="stat-unit">mmHg</div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card spo2">
                <div class="stat-icon">💨</div>
                <div class="stat-value">{{ latestVital.bloodOxygen || '--' }}</div>
                <div class="stat-label">{{ t("msg.vital.addDialog.labels.spo2") }}</div>
                <div class="stat-unit">%</div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card temperature">
                <div class="stat-icon">🌡️</div>
                <div class="stat-value">{{ latestVital.bodyTemperature || '--' }}</div>
                <div class="stat-label">{{ t("msg.vital.addDialog.labels.temperature") }}</div>
                <div class="stat-unit">°C</div>
              </el-card>
            </el-col>
            <el-col :xs="12" :sm="8" :md="4">
              <el-card shadow="hover" class="vital-stat-card records">
                <div class="stat-icon">📊</div>
                <div class="stat-value">{{ myVitalCards.length }}</div>
                <div class="stat-label">记录总数</div>
                <div class="stat-unit">条</div>
              </el-card>
            </el-col>
          </el-row>

          <!-- 图表区域 -->
          <el-row :gutter="16" class="vital-charts">
            <!-- 趋势图 -->
            <el-col :span="24">
              <el-card shadow="hover" class="chart-card">
                <template #header>
                  <div class="chart-header">
                    <span class="chart-title">体征趋势</span>
                    <el-radio-group v-model="trendMetric" size="small" @change="renderTrendChart">
                      <el-radio-button label="heartRate">心率</el-radio-button>
                      <el-radio-button label="bloodPressure">血压</el-radio-button>
                      <el-radio-button label="bloodOxygen">血氧</el-radio-button>
                      <el-radio-button label="bodyTemperature">体温</el-radio-button>
                    </el-radio-group>
                  </div>
                </template>
                <div ref="trendChartRef" class="chart-container"></div>
              </el-card>
            </el-col>
          </el-row>

          <!-- 历史记录表格 -->
          <el-card shadow="hover" class="history-card">
            <template #header>
              <div class="chart-header">
                <span class="chart-title">历史记录</span>
                <span class="record-count">共 {{ myVitalCards.length }} 条记录</span>
              </div>
            </template>
            <el-table :data="paginatedVitals" stripe style="width: 100%" max-height="400">
              <el-table-column prop="recordTime" label="记录时间" min-width="160" />
              <el-table-column prop="heartRate" label="心率" min-width="80">
                <template #default="{ row }">
                  <span :class="getHeartRateClass(row.heartRate)">{{ row.heartRate }}</span>
                </template>
              </el-table-column>
              <el-table-column label="血压" min-width="100">
                <template #default="{ row }">
                  <span :class="getBloodPressureClass(row.bloodPressureSystolic)">
                    {{ row.bloodPressureSystolic }}/{{ row.bloodPressureDiastolic }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="bloodOxygen" label="血氧" min-width="80">
                <template #default="{ row }">
                  <span :class="getSpo2Class(row.bloodOxygen)">{{ row.bloodOxygen }}%</span>
                </template>
              </el-table-column>
              <el-table-column prop="bodyTemperature" label="体温" min-width="80">
                <template #default="{ row }">
                  <span :class="getTemperatureClass(row.bodyTemperature)">{{ row.bodyTemperature }}°C</span>
                </template>
              </el-table-column>
              <el-table-column prop="note" label="备注" min-width="120" show-overflow-tooltip />
            </el-table>
            <div class="history-pagination">
              <el-pagination
                v-model:current-page="historyPageNum"
                v-model:page-size="historyPageSize"
                :total="myVitalCards.length"
                :page-sizes="[5, 10, 20]"
                layout="total, sizes, prev, pager, next"
                small
                background
              />
            </div>
          </el-card>
        </template>

        <el-empty v-else :description="t('msg.vital.mine.empty')" />
      </div>
    </div>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  watch,
  computed,
  nextTick,
  onBeforeUnmount,
} from "vue";
import dayjs from "dayjs";
import { Line, Radar } from "@antv/g2plot";
import { ElMessage, ElMessageBox } from "element-plus";
import userImg from "@/assets/images/user.png";
import api from "@/api/api";
import { useAllDataStore } from "@/stores";
import { useI18n } from "vue-i18n";
import { useCurrentUserId } from "@/composables/useCurrentUserId";

const { userId, me, fetchMe } = useCurrentUserId();
const { t, locale } = useI18n();
const store = useAllDataStore();
const userName = store.state.userName;
const loginTime = store.state.loginTime;

//用户显示的体征信号
const myVitalCards = ref([]); // 普通用户走马灯数据
const loadingMyVitals = ref(false);

// 普通用户图表相关
const trendChartRef = ref(null);
let trendChartInstance = null;

const trendMetric = ref('heartRate');
const historyPageNum = ref(1);
const historyPageSize = ref(5);

// 计算属性：最新体征数据
const latestVital = computed(() => {
  if (myVitalCards.value.length === 0) return {};
  // 按时间排序，取最新的
  const sorted = [...myVitalCards.value].sort((a, b) => 
    new Date(b.recordTime) - new Date(a.recordTime)
  );
  return sorted[0] || {};
});

// 计算属性：分页后的历史记录
const paginatedVitals = computed(() => {
  const sorted = [...myVitalCards.value].sort((a, b) => 
    new Date(b.recordTime) - new Date(a.recordTime)
  );
  const start = (historyPageNum.value - 1) * historyPageSize.value;
  return sorted.slice(start, start + historyPageSize.value);
});

// 状态判断函数
function getHeartRateClass(value) {
  if (!value) return '';
  if (value < 60) return 'status-low';
  if (value > 100) return 'status-high';
  return 'status-normal';
}

function getBloodPressureClass(systolic) {
  if (!systolic) return '';
  if (systolic < 90) return 'status-low';
  if (systolic > 140) return 'status-high';
  return 'status-normal';
}

function getSpo2Class(value) {
  if (!value) return '';
  if (value < 95) return 'status-high';
  return 'status-normal';
}

function getTemperatureClass(value) {
  if (!value) return '';
  if (value < 36) return 'status-low';
  if (value > 37.3) return 'status-high';
  return 'status-normal';
}

// 渲染趋势图
function renderTrendChart() {
  if (!trendChartRef.value) {
    console.log('趋势图容器未就绪');
    return;
  }
  if (myVitalCards.value.length === 0) {
    console.log('没有数据，跳过趋势图渲染');
    return;
  }

  const sorted = [...myVitalCards.value].sort((a, b) => 
    new Date(a.recordTime) - new Date(b.recordTime)
  );

  let data = [];
  let yAxisTitle = '';

  if (trendMetric.value === 'bloodPressure') {
    // 血压显示两条线
    data = sorted.flatMap(item => [
      { time: dayjs(item.recordTime).format('MM-DD HH:mm'), value: item.bloodPressureSystolic, type: '收缩压' },
      { time: dayjs(item.recordTime).format('MM-DD HH:mm'), value: item.bloodPressureDiastolic, type: '舒张压' },
    ]);
    yAxisTitle = 'mmHg';
  } else {
    const metricMap = {
      heartRate: { field: 'heartRate', label: '心率', unit: '次/分' },
      bloodOxygen: { field: 'bloodOxygen', label: '血氧', unit: '%' },
      bodyTemperature: { field: 'bodyTemperature', label: '体温', unit: '°C' },
    };
    const metric = metricMap[trendMetric.value];
    data = sorted.map(item => ({
      time: dayjs(item.recordTime).format('MM-DD HH:mm'),
      value: item[metric.field],
      type: metric.label,
    }));
    yAxisTitle = metric.unit;
  }

  const config = {
    data,
    xField: 'time',
    yField: 'value',
    seriesField: 'type',
    smooth: true,
    animation: {
      appear: {
        animation: 'path-in',
        duration: 1000,
      },
    },
    xAxis: {
      label: {
        autoRotate: true,
        style: { fontSize: 11 },
      },
    },
    yAxis: {
      title: { text: yAxisTitle },
    },
    legend: {
      position: 'top',
    },
    point: {
      size: 3,
      shape: 'circle',
    },
    tooltip: {
      showMarkers: true,
    },
    theme: 'light',
  };

  if (trendChartInstance) {
    trendChartInstance.destroy();
  }
  trendChartInstance = new Line(trendChartRef.value, config);
  trendChartInstance.render();
}

// 渲染所有普通用户图表
function renderUserCharts() {
  // 使用 setTimeout 确保 DOM 完全渲染
  setTimeout(() => {
    nextTick(() => {
      console.log('开始渲染图表，数据条数:', myVitalCards.value.length);
      console.log('最新数据:', latestVital.value);
      console.log('趋势图容器:', trendChartRef.value);
      
      renderTrendChart();
    });
  }, 300);
}

// 监听数据变化重新渲染图表
watch(
  () => myVitalCards.value.length,
  (newLen) => {
    if (newLen > 0 && !isSuperVise.value) {
      renderUserCharts();
    }
  }
);

// 编辑与查看
const currentRole = ref(store.state.role);
const actionButtons = ref(["view"]); // 默认只有查看
const isSuperVise = ref(false);

function initButton() {
  if (currentRole.value === "超级管理员") {
    isSuperVise.value = true;
    actionButtons.value = ["view", "edit"];
  } else {
    actionButtons.value = ["view"];
  }
}

// 表格 & 分页 & 查询
const tableData = ref([]);
const total = ref(0);
const pageNum = ref(1);
const pageSize = ref(10);
const searchForm = ref({ userId: "", note: "" });
const userMap = ref({});

//编辑查找视图
const leftViewMode = ref("cards"); // 'cards' | 'form'

const leftViewOptions = computed(() => [
  { label: t("msg.vital.editDialog.leftView.cards"), value: "cards" },
  { label: t("msg.vital.editDialog.leftView.form"), value: "form" },
]);

const tableColumns = computed(() => [
  { prop: "id", label: t("msg.vital.table.columns.id"), minWidth: 80 },
  { prop: "userId", label: t("msg.vital.table.columns.userId"), minWidth: 100 },
  {
    prop: "username",
    label: t("msg.vital.table.columns.username"),
    minWidth: 140,
  },
  {
    prop: "heartRate",
    label: t("msg.vital.table.columns.heartRate"),
    minWidth: 100,
  },
  {
    prop: "bloodPressureSystolic",
    label: t("msg.vital.table.columns.systolic"),
    minWidth: 120,
  },
  {
    prop: "bloodPressureDiastolic",
    label: t("msg.vital.table.columns.diastolic"),
    minWidth: 120,
  },
  {
    prop: "bloodOxygen",
    label: t("msg.vital.table.columns.spo2"),
    minWidth: 100,
  },
  {
    prop: "bodyTemperature",
    label: t("msg.vital.table.columns.temperature"),
    minWidth: 100,
  },
  {
    prop: "recordTime",
    label: t("msg.vital.table.columns.recordTime"),
    minWidth: 180,
  },
  { prop: "note", label: t("msg.vital.table.columns.note"), minWidth: 120 },
]);

//新增 和 编辑校验规则国际化
function createAddRules() {
  return {
    userId: [
      {
        required: true,
        message: t("msg.vital.validate.userIdRequired"),
        trigger: "blur",
      },
    ],
    heartRate: [
      {
        required: true,
        message: t("msg.vital.validate.heartRateRequired"),
        trigger: "blur",
      },
    ],
    bloodPressureSystolic: [
      {
        required: true,
        message: t("msg.vital.validate.systolicRequired"),
        trigger: "blur",
      },
    ],
    bloodPressureDiastolic: [
      {
        required: true,
        message: t("msg.vital.validate.diastolicRequired"),
        trigger: "blur",
      },
    ],
    bloodOxygen: [
      {
        required: true,
        message: t("msg.vital.validate.spo2Required"),
        trigger: "blur",
      },
    ],
    bodyTemperature: [
      {
        required: true,
        message: t("msg.vital.validate.temperatureRequired"),
        trigger: "blur",
      },
    ],
    recordTime: [
      {
        required: true,
        message: t("msg.vital.validate.timeRequired"),
        trigger: "change",
      },
    ],
  };
}

function createEditRules() {
  // 和新增一样，只是不校验 userId
  const rules = createAddRules();
  delete rules.userId;
  return rules;
}

const addRules = ref(createAddRules());
const editRules = ref(createEditRules());

async function fetchVitalSigns() {
  try {
    const params = { pageNum: pageNum.value, pageSize: pageSize.value };
    if (searchForm.value.userId) params.userId = searchForm.value.userId;
    if (searchForm.value.note) params.query = searchForm.value.note;
    const res = await api.getVitalSignsList(params);
    const list = res.list || [];

    // 给每条记录附上 username 字段
    tableData.value = list.map((item) => ({
      ...item,
      username: userMap.value[item.userId] || "", // 找不到就空着
    }));

    total.value = res.total;
  } catch (e) {
    console.error("获取失败", e);
  }
}
function onSearch() {
  pageNum.value = 1;
  fetchVitalSigns();
}
function onReset() {
  searchForm.value = { userId: "", note: "" };
  pageNum.value = 1;
  fetchVitalSigns();
}
function handlePageChange(p) {
  pageNum.value = p;
  fetchVitalSigns();
}
function handleSizeChange(s) {
  pageSize.value = s;
  pageNum.value = 1;
  fetchVitalSigns();
}

// 新增
const addDialogVisible = ref(false);
const addForm = ref({
  userId: null,
  heartRate: null,
  bloodPressureSystolic: null,
  bloodPressureDiastolic: null,
  bloodOxygen: null,
  bodyTemperature: null,
  recordTime: "",
  note: "",
});

const addFormRef = ref(null);
function openAddDialog() {
  Object.assign(addForm.value, {
    userId: null,
    heartRate: null,
    bloodPressureSystolic: null,
    bloodPressureDiastolic: null,
    bloodOxygen: null,
    bodyTemperature: null,
    recordTime: "",
    note: "",
  });
  addDialogVisible.value = true;
}
function resetAddForm() {
  addFormRef.value?.clearValidate();
}
async function submitAdd() {
  const valid = await addFormRef.value.validate().catch(() => false);
  if (!valid) return;
  try {
    const p = { ...addForm.value };
    p.recordTime = dayjs(p.recordTime).format("YYYY-MM-DD HH:mm:ss");
    await api.addVitalSigns(p);
    ElMessage.success(t("msg.vital.message.addSuccess"));
    addDialogVisible.value = false;
    fetchVitalSigns();
  } catch (err) {
    console.error(err);
    ElMessage.error(
      err.response?.data?.message || t("msg.vital.message.addFail")
    );
  }
}

// 编辑
const editDialogVisible = ref(false);
const editForm = ref({
  id: null,
  userId: null,
  heartRate: null,
  bloodPressureSystolic: null,
  bloodPressureDiastolic: null,
  bloodOxygen: null,
  bodyTemperature: null,
  recordTime: "",
  note: "",
});

const editFormRef = ref(null);
const dialogMode = ref("view");

// 打开「查看」弹窗
function openViewDialog(row) {
  dialogMode.value = "view";
  Object.assign(editForm.value, row);
  leftViewMode.value = "cards"; // 查看默认卡片
  editDialogVisible.value = true;
}

// 打开「编辑」弹窗
function openEditDialog(row) {
  dialogMode.value = "edit";
  Object.assign(editForm.value, row);
  leftViewMode.value = "form"; // 编辑默认表单
  editDialogVisible.value = true;
}

function resetEditForm() {
  editFormRef.value?.clearValidate();
}
async function submitEdit() {
  const v = await editFormRef.value.validate().catch(() => false);
  if (!v) return;
  try {
    const p = { ...editForm.value };
    p.recordTime = dayjs(p.recordTime).format("YYYY-MM-DD HH:mm:ss");
    delete p.userId;
    await api.updateVitalSigns(p);
    ElMessage.success(t("msg.vital.message.updateSuccess"));
    editDialogVisible.value = false;
    fetchVitalSigns();
  } catch (err) {
    console.error(err);
    ElMessage.error(
      err.response?.data?.message || t("msg.vital.message.updateFail")
    );
  }
}

// 删除
async function confirmDelete(id) {
  try {
    await ElMessageBox.confirm(
      t("msg.vital.message.deleteConfirm"),
      t("msg.vital.message.deleteConfirmTitle"),
      { type: "warning" }
    );
    await api.deleteVitalSigns({ id });
    ElMessage.success(t("msg.vital.message.deleteSuccess"));
    if (tableData.value.length === 1 && pageNum.value > 1) pageNum.value--;
    fetchVitalSigns();
  } catch (e) {
    if (e !== "cancel") console.error(e);
  }
}

//用于新增用户选择器添加用户id
const userOptions = ref([]);

//加载所有用户
async function loadUserMap() {
  try {
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 1000,
      query: "",
    });

    const map = {};
    const opts = (res.list || []).map((u) => {
      map[u.id] = u.username;
      return {
        value: u.id,
        label: `${u.username} (ID:${u.id})`,
      };
    });

    userMap.value = map;
    userOptions.value = opts;
  } catch (e) {
    console.error("加载用户列表失败", e);
  }
}

//雷达图：体征可视化
const radarRef = ref(null);
let radarInstance = null;

// 把采集到的体征值转换为 0~100 的分值，方便画图
function buildRadarData() {
  const v = editForm.value || {};
  const hr = Number(v.heartRate) || 0;
  const sbp = Number(v.bloodPressureSystolic) || 0;
  const dbp = Number(v.bloodPressureDiastolic) || 0;
  const spo2 = Number(v.bloodOxygen) || 0;
  const temp = Number(v.bodyTemperature) || 0;

  // 归一化到 0-100 分数，更适合雷达图显示
  const normalizeHeartRate = Math.min(100, Math.max(0, (hr / 150) * 100));
  const normalizeSystolic = Math.min(100, Math.max(0, (sbp / 180) * 100));
  const normalizeDiastolic = Math.min(100, Math.max(0, (dbp / 120) * 100));
  const normalizeSpo2 = Math.min(100, Math.max(0, spo2));
  const normalizeTemp = Math.min(100, Math.max(0, ((temp - 30) / 12) * 100));

  return [
    { item: t("msg.vital.radar.heartRate"), score: normalizeHeartRate, raw: hr },
    { item: t("msg.vital.radar.systolic"), score: normalizeSystolic, raw: sbp },
    { item: t("msg.vital.radar.diastolic"), score: normalizeDiastolic, raw: dbp },
    { item: t("msg.vital.radar.spo2"), score: normalizeSpo2, raw: spo2 },
    { item: t("msg.vital.radar.temperature"), score: normalizeTemp, raw: temp },
  ];
}

function renderRadar() {
  if (!radarRef.value) return;
  const data = buildRadarData();
  
  const config = {
    data,
    xField: "item",
    yField: "score",
    meta: {
      score: {
        min: 0,
        max: 100,
      },
    },
    xAxis: {
      label: {
        style: {
          fontSize: 12,
          fontWeight: 500,
          fill: '#606266',
        },
      },
      line: null,
      tickLine: null,
    },
    yAxis: {
      label: false,
      grid: {
        line: {
          style: {
            lineDash: [4, 4],
            stroke: '#e4e7ed',
          },
        },
        alternateColor: 'rgba(64, 158, 255, 0.04)',
      },
    },
    area: {
      style: {
        fillOpacity: 0.25,
        fill: 'l(270) 0:#409EFF 1:#67C23A',
      },
    },
    line: {
      style: {
        stroke: '#409EFF',
        lineWidth: 2,
      },
    },
    point: {
      size: 4,
      shape: 'circle',
      style: {
        fill: '#fff',
        stroke: '#409EFF',
        lineWidth: 2,
      },
    },
    tooltip: {
      customContent: (title, items) => {
        if (!items || items.length === 0) return '';
        const item = items[0];
        const rawData = data.find(d => d.item === item.data.item);
        return `<div style="padding: 8px 12px;">
          <div style="font-weight: 600; margin-bottom: 4px;">${item.data.item}</div>
          <div style="color: #409EFF;">原始值: ${rawData?.raw || '--'}</div>
          <div style="color: #67C23A;">健康指数: ${item.data.score.toFixed(0)}%</div>
        </div>`;
      },
    },
    smooth: true,
    legend: false,
  };

  if (radarInstance) {
    radarInstance.destroy();
    radarInstance = null;
  }
  radarInstance = new Radar(radarRef.value, config);
  radarInstance.render();
}

// 弹窗打开时渲染一次
watch(
  () => editDialogVisible.value,
  (visible) => {
    if (visible) {
      nextTick(() => {
        renderRadar();
      });
    }
  }
);

// 表单值变化时刷新图
watch(
  () => ({ ...editForm.value }),
  () => {
    if (editDialogVisible.value) {
      if (radarInstance) {
        radarInstance.destroy();
        radarInstance = null;
      }
      renderRadar();
    }
  },
  { deep: true }
);

//让切换语言时更新规则里的提示文字，同时销毁旧的雷达图
watch(
  () => locale.value,
  () => {
    addRules.value = createAddRules();
    editRules.value = createEditRules();
    if (radarInstance && editDialogVisible.value) {
      radarInstance.destroy();
      radarInstance = null;
      nextTick(() => renderRadar());
    }
  }
);

//初始化编辑/查看按钮/普通用户获取体征信号
onMounted(async () => {
  initButton();

  if (isSuperVise.value) {
    await loadUserMap();
    await fetchVitalSigns();
    return;
  }

  // 普通用户
  await fetchMe({ pageSize: 100 });
  if (!userId.value) return;

  loadingMyVitals.value = true;
  try {
    await printAllVitalSignsByUserId(Number(userId.value));
    // 数据加载完成后渲染图表
    renderUserCharts();
  } finally {
    loadingMyVitals.value = false;
  }
});
//普通用户用于获取属于自己userid 对应的所有id体征信号
async function printAllVitalSignsByUserId(userId) {
  try {
    const pageSize = 100;
    let pageNum = 1;

    const allRecords = [];
    let total = 0;

    while (true) {
      const params = { pageNum, pageSize, userId };
      const res = await api.getVitalSignsList(params);

      const list = res.list || [];
      total = res.total ?? total;

      const picked = list.map((item) => ({
        id: item.id,
        userId: item.userId,
        heartRate: item.heartRate,
        bloodPressureSystolic: item.bloodPressureSystolic,
        bloodPressureDiastolic: item.bloodPressureDiastolic,
        bloodOxygen: item.bloodOxygen,
        bodyTemperature: item.bodyTemperature,
        recordTime: item.recordTime,
        note: item.note,
      }));

      allRecords.push(...picked);

      //关键：每次拿到数据就同步到页面
      myVitalCards.value = [...allRecords];

      if (list.length < pageSize) break;
      if (total && allRecords.length >= total) break;

      pageNum += 1;
    }

    // 方式1：一次性打印数组
    console.log(`userId=${userId} 的体征记录：`, allRecords);

    return allRecords;
  } catch (e) {
    console.error("打印体征记录失败", e);
    return [];
  }
}

onBeforeUnmount(() => {
  if (radarInstance) {
    radarInstance.destroy();
    radarInstance = null;
  }
  // 销毁普通用户图表
  if (trendChartInstance) {
    trendChartInstance.destroy();
    trendChartInstance = null;
  }
});
</script>

<style scoped lang="less">
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: #f5f7fa;

  .user-card {
    .user-info {
      display: flex;
      align-items: center;
    }
  }

  .avatar {
    width: 90px;
    height: 90px;
    border-radius: 50%;
    margin-right: 20px;
    border: 3px solid #ebeef5;
    object-fit: cover;
  }

  .login-info {
    display: flex;
    gap: 30px;
  }

  .filter-card {
    .filter-form {
      display: flex;
      align-items: center;
      padding: 12px;
    }
  }

  .data-table {
    .table-title {
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 12px;
      color: #303133;
    }
  }

  .actions {
    text-align: right;
    margin: 10px;
  }

  .pagination-wrap {
    margin-top: 16px;
    text-align: right;
  }

  .edit-dialog-body {
    display: flex;
    align-items: flex-start;
    gap: 24px;
    .edit-left {
      flex: 1 1 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .edit-form {
      flex: 1 1 0;
    }
    .left-toolbar {
      display: flex;
      justify-content: flex-start;
    }

    // 弹窗里复用普通用户卡片样式，但让间距更紧凑一点
    .vs-page--dialog {
      height: auto; // 弹窗内不要强行 320
      padding: 0;
    }

    .vs-page--dialog .vs-grid {
      gap: 16px;
      justify-content: flex-start;
    }
    .edit-radar {
      flex: 1 1 0;
      padding-left: 16px;
      border-left: 1px solid #ebeef5;
      display: flex;
      flex-direction: column;

      .radar-title {
        font-size: 14px;
        color: #303133;
        margin-bottom: 8px;
      }

      .radar-chart {
        flex: 1;
        min-height: 280px;
      }
    }
  }

  /* 表格样式 */
  :deep(.el-table td.el-table__cell) {
    div {
      box-sizing: border-box;
      display: flex;
      justify-content: space-around;
    }
  }

  :deep(.el-table .el-table__cell) {
    box-sizing: border-box;
    min-width: 0;
    padding: 8px 0;
    position: relative;
    text-align: center;
    text-overflow: ellipsis;
    vertical-align: middle;
    z-index: var(--el-table-index);
  }

  // ========== 普通用户体征数据可视化样式 ==========
  
  // 统计卡片
  .vital-stat-cards {
    margin-bottom: 16px;
  }

  .vital-stat-card {
    text-align: center;
    padding: 16px 8px;
    border-radius: 12px;
    transition: all 0.3s ease;
    margin-bottom: 16px;

    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
    }

    .stat-icon {
      font-size: 28px;
      margin-bottom: 8px;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #303133;
      line-height: 1.2;
    }

    .stat-label {
      font-size: 13px;
      color: #606266;
      margin-top: 4px;
    }

    .stat-unit {
      font-size: 12px;
      color: #909399;
    }

    &.heart-rate {
      border-top: 3px solid #f56c6c;
    }
    &.systolic {
      border-top: 3px solid #e6a23c;
    }
    &.diastolic {
      border-top: 3px solid #409eff;
    }
    &.spo2 {
      border-top: 3px solid #67c23a;
    }
    &.temperature {
      border-top: 3px solid #909399;
    }
    &.records {
      border-top: 3px solid #b37feb;
    }
  }

  // 图表区域
  .vital-charts {
    margin-bottom: 16px;
  }

  .chart-card {
    margin-bottom: 16px;
    
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .chart-title {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
      }
    }

    .chart-container {
      height: 300px;
    }
  }

  // 仪表盘区域
  .vital-gauges {
    margin-bottom: 16px;
  }

  .gauge-card {
    margin-bottom: 16px;

    .gauge-title {
      font-size: 14px;
      font-weight: bold;
      color: #303133;
    }

    .gauge-container {
      height: 200px;
    }

    .gauge-info {
      text-align: center;
      margin-top: 8px;

      .normal-range {
        font-size: 12px;
        color: #909399;
        background: #f5f7fa;
        padding: 4px 12px;
        border-radius: 12px;
      }
    }
  }

  // 历史记录卡片
  .history-card {
    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;

      .chart-title {
        font-size: 16px;
        font-weight: bold;
        color: #303133;
      }

      .record-count {
        font-size: 13px;
        color: #909399;
      }
    }

    .history-pagination {
      margin-top: 16px;
      display: flex;
      justify-content: flex-end;
    }
  }

  // 状态颜色
  .status-normal {
    color: #67c23a;
    font-weight: 600;
  }

  .status-high {
    color: #f56c6c;
    font-weight: 600;
  }

  .status-low {
    color: #e6a23c;
    font-weight: 600;
  }

  //普通用户：走马灯页内指标卡片布局
  .vs-page {
    height: 320px;
    padding: 12px;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 10px;

    .vs-page-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding: 0 4px;

      .vs-title {
        font-size: 14px;
        font-weight: 700;
        color: #303133;
      }

      .vs-sub {
        font-size: 12px;
        color: #909399;
      }
    }

    .vs-grid {
      flex: 1;
      display: flex;
      flex-wrap: wrap;
      gap: 32px;
      align-content: flex-start;
      justify-content: center;
      overflow: auto; /* 指标多时可滚动 */
      padding-right: 4px;

      .metric-card-view-edit {
        width: 100% !important;
      }
      .metric-card {
        width: 260px;
        height: auto;
        border-radius: 10px;
        border-top-width: 4px; // 上边框更粗
        border-left-width: 4px; // 左边框更粗
        border-top-color: blue;
        border-left-color: red;

        .metric-top {
          display: flex;
          justify-content: space-between;
          align-items: baseline;

          .metric-name {
            font-size: 13px;
            color: #606266;
            font-weight: 600;
          }

          .metric-value {
            font-size: 20px;
            font-weight: 800;
            color: #303133;
          }
        }

        .metric-foot {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          gap: 8px;
          font-size: 12px;
          color: #909399;

          .foot-time {
            white-space: nowrap;
          }

          .foot-note {
            flex: 1;
            text-align: right;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
  }
}
</style>
