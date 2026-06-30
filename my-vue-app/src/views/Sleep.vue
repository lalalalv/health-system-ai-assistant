<template>
  <div class="page-sleep">
    <!-- 顶部操作栏 -->
    <div class="header">
      <div class="header-left">
        <h2>{{ $t("msg.sleep.title") }}</h2>
        <el-tag type="info" class="ml-2" effect="dark">
          {{ $t("msg.sleep.weekRecordCount", { count: weekRecordCount }) }}
        </el-tag>

        <!-- 管理员专属：下拉选择用户（按用户名/ID搜索） -->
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
        <el-button
          type="primary"
          :icon="Plus"
          @click="openRecordDialog('add')"
          size="default"
        >
          {{ $t("msg.sleep.actions.addRecord") }}
        </el-button>
        <el-button
          type="success"
          :icon="Setting"
          @click="openGoalDialog"
          size="default"
          plain
        >
          {{ $t("msg.sleep.actions.goal") }}
        </el-button>
      </div>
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
            <el-icon :size="24"><Moon /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ formatDuration(statistics.avgSleepDuration) }}
            </div>
            <div class="stat-label">
              {{ $t("msg.sleep.stats.avgDuration") }}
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
            <el-icon :size="24"><Star /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ statistics.avgSleepQuality || 0
              }}<span class="unit">{{ $t("msg.sleep.unit.score") }}</span>
            </div>
            <div class="stat-label">{{ $t("msg.sleep.stats.avgQuality") }}</div>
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
            <el-icon :size="24"><Clock /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ statistics.avgSleepEfficiency || 0
              }}<span class="unit">{{ $t("msg.sleep.unit.percent") }}</span>
            </div>
            <div class="stat-label">
              {{ $t("msg.sleep.stats.avgEfficiency") }}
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
            <el-icon :size="24"><TrendCharts /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">
              {{ statistics.recordedDays || 0
              }}<span class="unit">{{ $t("msg.sleep.unit.day") }}</span>
            </div>
            <div class="stat-label">
              {{ $t("msg.sleep.stats.recordedDays") }}
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 睡眠趋势图表 & 睡眠建议 -->
    <el-row :gutter="20" class="chart-section">
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <div class="card-header">
              <span>{{ $t("msg.sleep.trend.title") }}</span>
              <el-radio-group
                v-model="trendPeriod"
                size="small"
                @change="loadTrendData"
              >
                <el-radio-button label="week">{{
                  $t("msg.sleep.trend.periodWeek")
                }}</el-radio-button>
                <el-radio-button label="month">{{
                  $t("msg.sleep.trend.periodMonth")
                }}</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div
            ref="trendChartRef"
            class="chart-container"
            v-loading="trendLoading"
          ></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card shadow="hover" class="advice-card">
          <template #header>
            <div class="card-header">
              <span>{{ $t("msg.sleep.advice.title") }}</span>
              <el-button
                type="primary"
                link
                @click="loadAdvice"
                :loading="adviceLoading"
              >
                <el-icon><Refresh /></el-icon>
              </el-button>
            </div>
          </template>
          <div class="advice-list" v-loading="adviceLoading">
            <div v-if="adviceList.length === 0" class="empty-advice">
              <el-empty
                :description="$t('msg.sleep.advice.empty')"
                :image-size="60"
              />
            </div>
            <div
              v-else
              v-for="(item, index) in adviceList"
              :key="index"
              class="advice-item"
            >
              <el-tag
                :type="getAdvicePriority(item.priority)"
                size="small"
                effect="dark"
              >
                {{
                  item.priority === "high"
                    ? $t("msg.sleep.advice.priorityHigh")
                    : item.priority === "medium"
                    ? $t("msg.sleep.advice.priorityMedium")
                    : $t("msg.sleep.advice.priorityLow")
                }}
              </el-tag>
              <div class="advice-content">
                <div class="advice-title">{{ item.title }}</div>
                <div class="advice-desc">{{ item.content }}</div>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 筛选工具栏 -->
    <div class="filter-bar">
      <div class="date-nav">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          :range-separator="$t('msg.sleep.date.rangeSeparator')"
          :start-placeholder="$t('msg.sleep.date.start')"
          :end-placeholder="$t('msg.sleep.date.end')"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          style="width: 280px"
          size="default"
          clearable
          @change="handleDateChange"
        />
        <el-button
          @click="clearDateRange"
          icon="Delete"
          circle
          size="small"
          type="default"
          plain
          class="ml-2"
        />
      </div>
    </div>

    <!-- 睡眠记录列表 -->
    <el-card class="record-list-card" shadow="hover" v-loading="loading">
      <template #header>
        <div class="card-header">
          <span>{{ $t("msg.sleep.record.title") }}</span>
          <el-badge :value="total" :max="99" type="primary" class="ml-2" />
        </div>
      </template>

      <div v-if="sleepRecords.length === 0" class="empty-state">
        <el-empty
          :description="$t('msg.sleep.record.empty')"
          :image-size="80"
        />
        <p class="empty-tip">{{ $t("msg.sleep.record.emptyTip") }}</p>
      </div>

      <div v-else class="record-items">
        <el-timeline>
          <el-timeline-item
            v-for="item in sleepRecords"
            :key="item.id"
            :timestamp="item.recordDate"
            :type="getQualityType(item.sleepQualityScore)"
            placement="top"
          >
            <el-card
              shadow="hover"
              class="record-item"
              :body-style="{ padding: '18px' }"
            >
              <div
                class="record-content-wrapper"
                @click="openRecordDialog('edit', item)"
              >
                <div class="record-main">
                  <div class="record-header">
                    <el-tag
                      :type="getQualityTag(item.sleepQualityLevel)"
                      size="small"
                      effect="dark"
                      class="mr-2"
                    >
                      {{
                        item.sleepQualityLevel ||
                        $t("msg.sleep.record.unassessed")
                      }}
                    </el-tag>
                    <span class="record-date">{{ item.recordDate }}</span>
                    <el-tag
                      v-if="item.isTargetMet"
                      type="success"
                      size="small"
                      class="ml-2"
                      effect="light"
                    >
                      {{ $t("msg.sleep.record.met") }}
                    </el-tag>
                  </div>

                  <div class="record-details">
                    <div class="detail-row">
                      <div class="detail-item">
                        <el-icon color="#667eea"><Sunrise /></el-icon>
                        <span class="label">{{
                          $t("msg.sleep.record.bed")
                        }}</span>
                        <span class="value">{{
                          formatTime(item.bedTime)
                        }}</span>
                      </div>
                      <div class="detail-item">
                        <el-icon color="#f5576c"><Sunny /></el-icon>
                        <span class="label">{{
                          $t("msg.sleep.record.wake")
                        }}</span>
                        <span class="value">{{
                          formatTime(item.wakeUpTime)
                        }}</span>
                      </div>
                      <div class="detail-item">
                        <el-icon color="#43e97b"><Timer /></el-icon>
                        <span class="label">{{
                          $t("msg.sleep.record.duration")
                        }}</span>
                        <span class="value">{{
                          formatDuration(item.sleepDuration)
                        }}</span>
                      </div>
                    </div>

                    <div
                      class="detail-row"
                      v-if="item.deepSleepDuration || item.lightSleepDuration"
                    >
                      <div class="detail-item">
                        <span class="label">{{
                          $t("msg.sleep.record.deep")
                        }}</span>
                        <span class="value">{{
                          formatDuration(item.deepSleepDuration)
                        }}</span>
                      </div>
                      <div class="detail-item">
                        <span class="label">{{
                          $t("msg.sleep.record.light")
                        }}</span>
                        <span class="value">{{
                          formatDuration(item.lightSleepDuration)
                        }}</span>
                      </div>
                      <div class="detail-item" v-if="item.remSleepDuration">
                        <span class="label">REM:</span>
                        <span class="value">{{
                          formatDuration(item.remSleepDuration)
                        }}</span>
                      </div>
                    </div>

                    <div class="meta-info">
                      <span v-if="item.sleepQualityScore">
                        <el-icon color="#909399"><Star /></el-icon>
                        {{ $t("msg.sleep.record.qualityScoreLabel") }}
                        {{ item.sleepQualityScore
                        }}{{ $t("msg.sleep.unit.score") }}
                      </span>
                      <span v-if="item.sleepEfficiency">
                        <el-icon color="#909399"><Odometer /></el-icon>
                        {{ $t("msg.sleep.record.efficiencyLabel") }}
                        {{ item.sleepEfficiency
                        }}{{ $t("msg.sleep.unit.percent") }}
                      </span>
                      <span v-if="item.wakeUpCount">
                        <el-icon color="#909399"><Warning /></el-icon>
                        {{ $t("msg.sleep.record.wakeCountLabel") }}
                        {{ item.wakeUpCount }}{{ $t("msg.sleep.unit.times") }}
                      </span>
                    </div>

                    <p class="note" v-if="item.note">{{ item.note }}</p>
                  </div>
                </div>

                <div class="record-actions" @click.stop>
                  <el-button
                    type="primary"
                    link
                    icon="Edit"
                    @click="openRecordDialog('edit', item)"
                    text
                  >
                    {{ $t("msg.sleep.record.edit") }}
                  </el-button>
                  <el-button
                    type="danger"
                    link
                    icon="Delete"
                    @click="handleDelete(item)"
                    text
                  >
                    {{ $t("msg.sleep.record.delete") }}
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

    <!-- 新增/编辑睡眠记录对话框 -->
    <el-dialog
      :title="
        recordAction === 'add'
          ? $t('msg.sleep.dialogRecord.addTitle')
          : $t('msg.sleep.dialogRecord.editTitle')
      "
      v-model="recordDialogVisible"
      width="720px"
      @close="closeRecordDialog"
      destroy-on-close
    >
      <el-form
        ref="recordFormRef"
        :model="recordForm"
        :rules="recordRules"
        label-width="100px"
        size="default"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.dialogRecord.recordDate')"
              prop="recordDate"
            >
              <el-date-picker
                v-model="recordForm.recordDate"
                type="date"
                :placeholder="$t('msg.sleep.dialogRecord.pickDate')"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.dialogRecord.bedTime')"
              prop="bedTime"
            >
              <el-date-picker
                v-model="recordForm.bedTime"
                type="datetime"
                :placeholder="$t('msg.sleep.dialogRecord.pickBedTime')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.dialogRecord.wakeUpTime')"
              prop="wakeUpTime"
            >
              <el-date-picker
                v-model="recordForm.wakeUpTime"
                type="datetime"
                :placeholder="$t('msg.sleep.dialogRecord.pickWakeUpTime')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.fallAsleepTime')">
              <el-date-picker
                v-model="recordForm.fallAsleepTime"
                type="datetime"
                :placeholder="$t('msg.sleep.dialogRecord.pickFallAsleepTime')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.sleepDuration')">
              <el-input-number
                v-model="recordForm.sleepDuration"
                :min="0"
                :max="1440"
                :step="10"
                style="width: 100%"
              >
                <template #append>{{ $t("msg.sleep.unit.minute") }}</template>
              </el-input-number>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">{{
          $t("msg.sleep.dialogRecord.sleepStageOptional")
        }}</el-divider>

        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="$t('msg.sleep.dialogRecord.deepDuration')">
              <el-input-number
                v-model="recordForm.deepSleepDuration"
                :min="0"
                :max="720"
                :step="5"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('msg.sleep.dialogRecord.lightDuration')">
              <el-input-number
                v-model="recordForm.lightSleepDuration"
                :min="0"
                :max="720"
                :step="5"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('msg.sleep.dialogRecord.remDuration')">
              <el-input-number
                v-model="recordForm.remSleepDuration"
                :min="0"
                :max="300"
                :step="5"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">{{
          $t("msg.sleep.dialogRecord.qualityEval")
        }}</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.qualityScore')">
              <el-slider
                v-model="recordForm.sleepQualityScore"
                :min="0"
                :max="100"
                show-input
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.nightAwake')">
              <el-input-number
                v-model="recordForm.wakeUpCount"
                :min="0"
                :max="20"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.moodBeforeBed')">
              <el-select
                v-model="recordForm.moodBeforeBed"
                :placeholder="$t('msg.sleep.dialogRecord.selectPlaceholder')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.sleep.options.mood.veryGood')"
                  value="很好"
                />
                <el-option
                  :label="$t('msg.sleep.options.mood.good')"
                  value="好"
                />
                <el-option
                  :label="$t('msg.sleep.options.common.normal')"
                  value="一般"
                />
                <el-option
                  :label="$t('msg.sleep.options.mood.bad')"
                  value="差"
                />
                <el-option
                  :label="$t('msg.sleep.options.common.veryBad')"
                  value="很差"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.dialogRecord.morningEnergy')">
              <el-select
                v-model="recordForm.morningEnergy"
                :placeholder="$t('msg.sleep.dialogRecord.selectPlaceholder')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.sleep.options.energy.energetic')"
                  value="充沛"
                />
                <el-option
                  :label="$t('msg.sleep.options.energy.good')"
                  value="良好"
                />
                <el-option
                  :label="$t('msg.sleep.options.common.normal')"
                  value="一般"
                />
                <el-option
                  :label="$t('msg.sleep.options.energy.tired')"
                  value="疲惫"
                />
                <el-option
                  :label="$t('msg.sleep.options.common.veryBad')"
                  value="很差"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.dialogRecord.activityBeforeBed')"
            >
              <el-select
                v-model="recordForm.activityBeforeBed"
                :placeholder="$t('msg.sleep.dialogRecord.selectPlaceholder')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.sleep.options.activity.reading')"
                  value="阅读"
                />
                <el-option
                  :label="$t('msg.sleep.options.activity.phone')"
                  value="看手机"
                />
                <el-option
                  :label="$t('msg.sleep.options.activity.tv')"
                  value="看电视"
                />
                <el-option
                  :label="$t('msg.sleep.options.activity.sport')"
                  value="运动"
                />
                <el-option
                  :label="$t('msg.sleep.options.activity.meditate')"
                  value="冥想"
                />
                <el-option
                  :label="$t('msg.sleep.options.activity.other')"
                  value="其他"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.dialogRecord.difficultyWakingUp')"
            >
              <el-select
                v-model="recordForm.difficultyWakingUp"
                :placeholder="$t('msg.sleep.dialogRecord.selectPlaceholder')"
                style="width: 100%"
              >
                <el-option
                  :label="$t('msg.sleep.options.difficulty.easy')"
                  value="容易"
                />
                <el-option
                  :label="$t('msg.sleep.options.common.normal')"
                  value="一般"
                />
                <el-option
                  :label="$t('msg.sleep.options.difficulty.hard')"
                  value="困难"
                />
                <el-option
                  :label="$t('msg.sleep.options.difficulty.veryHard')"
                  value="很困难"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">{{
          $t("msg.sleep.dialogRecord.otherFactors")
        }}</el-divider>

        <el-row :gutter="20">
          <el-col :span="6">
            <el-form-item :label="$t('msg.sleep.dialogRecord.caffeine')">
              <el-switch v-model="recordForm.caffeineIntake" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('msg.sleep.dialogRecord.alcohol')">
              <el-switch v-model="recordForm.alcoholIntake" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('msg.sleep.dialogRecord.nightmare')">
              <el-switch v-model="recordForm.nightmare" />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item :label="$t('msg.sleep.dialogRecord.snoring')">
              <el-switch v-model="recordForm.snoring" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item :label="$t('msg.sleep.dialogRecord.note')">
          <el-input
            v-model="recordForm.note"
            type="textarea"
            :placeholder="$t('msg.sleep.dialogRecord.notePlaceholder')"
            :rows="2"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeRecordDialog" plain>{{
          $t("msg.universal.cancel")
        }}</el-button>
        <el-button
          type="primary"
          @click="onRecordSubmit"
          :loading="submitLoading"
          >{{ $t("msg.universal.confirm") }}</el-button
        >
      </template>
    </el-dialog>

    <!-- 睡眠目标设置对话框 -->
    <el-dialog
      :title="$t('msg.sleep.goal.title')"
      v-model="goalDialogVisible"
      width="600px"
      @close="closeGoalDialog"
      destroy-on-close
    >
      <el-form
        ref="goalFormRef"
        :model="goalForm"
        :rules="goalRules"
        label-width="120px"
        size="default"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.goal.targetBedTime')"
              prop="targetBedTime"
            >
              <el-time-picker
                v-model="goalForm.targetBedTime"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
                :placeholder="$t('msg.sleep.goal.pickTime')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.goal.targetWakeUpTime')"
              prop="targetWakeUpTime"
            >
              <el-time-picker
                v-model="goalForm.targetWakeUpTime"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
                :placeholder="$t('msg.sleep.goal.pickTime')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.targetSleepDuration')">
              <el-input-number
                v-model="goalForm.targetSleepDuration"
                :min="240"
                :max="720"
                :step="30"
                style="width: 100%"
              />
              <div class="form-tip">
                {{
                  $t("msg.sleep.goal.durationTip", {
                    h: Math.floor(goalForm.targetSleepDuration / 60),
                    m: goalForm.targetSleepDuration % 60,
                  })
                }}
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.targetQuality')">
              <el-input-number
                v-model="goalForm.targetSleepQuality"
                :min="0"
                :max="100"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.targetDaysPerWeek')">
              <el-input-number
                v-model="goalForm.targetDaysPerWeek"
                :min="1"
                :max="7"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.enable')">
              <el-switch v-model="goalForm.isActive" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">{{
          $t("msg.sleep.goal.reminderSettings")
        }}</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.bedtimeReminder')">
              <el-switch v-model="goalForm.bedtimeReminderEnabled" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.goal.reminderTime')"
              v-if="goalForm.bedtimeReminderEnabled"
            >
              <el-time-picker
                v-model="goalForm.bedtimeReminderTime"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
                :placeholder="$t('msg.sleep.goal.pickTime')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('msg.sleep.goal.wakeupReminder')">
              <el-switch v-model="goalForm.wakeupReminderEnabled" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              :label="$t('msg.sleep.goal.reminderTime')"
              v-if="goalForm.wakeupReminderEnabled"
            >
              <el-time-picker
                v-model="goalForm.wakeupReminderTime"
                format="HH:mm:ss"
                value-format="HH:mm:ss"
                :placeholder="$t('msg.sleep.goal.pickTime')"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 目标达成情况 -->
        <el-divider content-position="left" v-if="goalAchievement">{{
          $t("msg.sleep.goal.achievement")
        }}</el-divider>
        <div
          class="achievement-stats"
          v-if="goalAchievement && goalAchievement.statistics"
        >
          <el-row :gutter="16">
            <el-col :span="8">
              <div class="achievement-item">
                <div class="achievement-value">
                  {{ goalAchievement.statistics.overallRate || 0 }}%
                </div>
                <div class="achievement-label">
                  {{ $t("msg.sleep.goal.overallRate") }}
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="achievement-item">
                <div class="achievement-value">
                  {{ goalAchievement.statistics.currentStreak || 0
                  }}{{ $t("msg.sleep.unit.day") }}
                </div>
                <div class="achievement-label">
                  {{ $t("msg.sleep.goal.currentStreak") }}
                </div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="achievement-item">
                <div
                  class="achievement-value"
                  :class="{
                    'text-success': goalAchievement.statistics.todayMet,
                  }"
                >
                  {{
                    goalAchievement.statistics.todayMet
                      ? $t("msg.sleep.goal.todayMet")
                      : $t("msg.sleep.goal.todayNotMet")
                  }}
                </div>
                <div class="achievement-label">
                  {{ $t("msg.sleep.goal.todayStatus") }}
                </div>
              </div>
            </el-col>
          </el-row>
        </div>
      </el-form>

      <template #footer>
        <el-button @click="resetGoal" type="warning" plain>{{
          $t("msg.sleep.goal.resetDefault")
        }}</el-button>
        <el-button @click="closeGoalDialog" plain>{{
          $t("msg.universal.cancel")
        }}</el-button>
        <el-button
          type="primary"
          @click="onGoalSubmit"
          :loading="goalSubmitLoading"
          >{{ $t("msg.sleep.goal.save") }}</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick, onUnmounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Plus,
  Setting,
  Moon,
  Star,
  Clock,
  TrendCharts,
  Refresh,
  Sunrise,
  Sunny,
  Timer,
  Odometer,
  Warning,
} from "@element-plus/icons-vue";
import api from "../api/api";
import dayjs from "dayjs";
import { useAllDataStore } from "@/stores";
import * as echarts from "echarts";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
// Store
const store = useAllDataStore();
console.log(store.state.userName + "---store");
console.log(store.state.userID + "---userID");

//  管理员判断（和 Alertcenter 一致）
const isAdmin = computed(() => store.state.role === "超级管理员");

//  下拉用户数据（管理员切换查看用）
const userOptions = ref([]);
const userOptionsLoading = ref(false);

// 可选：记录 userId -> username（后面如果你想显示“当前查看用户”也能用）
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

//  确保“当前选中 userId”在下拉里能显示 label（否则 el-select 可能空白）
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

//  管理员切换用户：刷新整页数据（列表/统计/趋势/建议/目标）
const handleAdminUserChange = async (uid) => {
  if (!uid) return;

  // 保险：切换时确保下拉能显示 label
  await ensureUserOption(uid);

  // 切换用户后，建议把分页/时间筛选重置一下（避免“上个用户的筛选条件”影响新用户）
  queryParams.pageNum = 1;
  dateRange.value = [];
  queryParams.startTime = "";
  queryParams.endTime = "";

  // 如果正在编辑弹窗，建议关掉，避免“编辑 A 用户时切到 B 用户”
  recordDialogVisible.value = false;
  goalDialogVisible.value = false;

  loadData();
  loadStatistics();
  loadAdvice();
  await nextTick();
  loadTrendData();
};

const handleAdminUserClear = () => {
  // 清空后不请求接口，直接清空页面数据
  queryParams.userId = null;
  sleepRecords.value = [];
  total.value = 0;

  statistics.value = {
    avgSleepDuration: 0,
    avgSleepQuality: 0,
    avgSleepEfficiency: 0,
    recordedDays: 0,
  };
  weekRecordCount.value = 0;
  adviceList.value = [];
  goalAchievement.value = null;

  // 清空趋势图
  if (trendChart) {
    trendChart.clear();
  }
};

const currentUserId = computed(() => {
  return store.state.userID || null;
});

// 状态变量
const loading = ref(false);
const submitLoading = ref(false);
const goalSubmitLoading = ref(false);
const trendLoading = ref(false);
const adviceLoading = ref(false);
const weekRecordCount = ref(0);

// 日期范围
const dateRange = ref([]);

// 查询参数
const queryParams = reactive({
  userId: null,
  pageNum: 1,
  pageSize: 10,
  startTime: "",
  endTime: "",
});

// 列表数据
const sleepRecords = ref([]);
const total = ref(0);

// 统计数据
const statistics = ref({
  avgSleepDuration: 0,
  avgSleepQuality: 0,
  avgSleepEfficiency: 0,
  recordedDays: 0,
});

// 趋势数据
const trendPeriod = ref("week");
const trendChartRef = ref(null);
let trendChart = null;

// 建议数据
const adviceList = ref([]);

// 睡眠记录表单
const recordDialogVisible = ref(false);
const recordAction = ref("add");
const recordFormRef = ref(null);
const recordForm = reactive({
  id: null,
  userId: null,
  recordDate: "",
  bedTime: "",
  wakeUpTime: "",
  fallAsleepTime: "",
  sleepDuration: 480,
  deepSleepDuration: null,
  lightSleepDuration: null,
  remSleepDuration: null,
  awakeDuration: null,
  sleepQualityScore: 80,
  sleepEfficiency: null,
  sleepLatency: null,
  moodBeforeBed: "",
  activityBeforeBed: "",
  caffeineIntake: false,
  alcoholIntake: false,
  medicationIntake: false,
  wakeUpCount: 0,
  nightmare: false,
  snoring: false,
  sleepTalking: false,
  teethGrinding: false,
  morningMood: "",
  morningEnergy: "",
  difficultyWakingUp: "",
  note: "",
});

const recordRules = {
  recordDate: [
    {
      required: true,
      message: t("msg.sleep.validate.recordDateRequired"),
      trigger: "change",
    },
  ],
  bedTime: [
    {
      required: true,
      message: t("msg.sleep.validate.bedTimeRequired"),
      trigger: "change",
    },
  ],
  wakeUpTime: [
    {
      required: true,
      message: t("msg.sleep.validate.wakeUpTimeRequired"),
      trigger: "change",
    },
  ],
};

// 睡眠目标表单
const goalDialogVisible = ref(false);
const goalFormRef = ref(null);
const goalForm = reactive({
  userId: null,
  targetBedTime: "22:30:00",
  targetWakeUpTime: "06:30:00",
  targetSleepDuration: 480,
  targetDaysPerWeek: 5,
  targetSleepQuality: 80,
  bedtimeReminderEnabled: true,
  bedtimeReminderTime: "22:00:00",
  wakeupReminderEnabled: true,
  wakeupReminderTime: "07:00:00",
  isActive: true,
});

const goalRules = {
  targetBedTime: [
    {
      required: true,
      message: t("msg.sleep.validate.targetBedTimeRequired"),
      trigger: "change",
    },
  ],
  targetWakeUpTime: [
    {
      required: true,
      message: t("msg.sleep.validate.targetWakeUpTimeRequired"),
      trigger: "change",
    },
  ],
};

const goalAchievement = ref(null);

// ============ 工具函数 ============

const formatDuration = (minutes) => {
  if (!minutes && minutes !== 0) return "--";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hu = t("msg.sleep.unit.hourShort");
  const mu = t("msg.sleep.unit.minuteShort");
  if (h > 0 && m > 0) return `${h}${hu}${m}${mu}`;
  if (h > 0) return `${h}${hu}`;
  return `${m}${mu}`;
};
const formatTime = (timeStr) => {
  if (!timeStr) return "--";
  return dayjs(timeStr).format("HH:mm");
};

const getQualityType = (score) => {
  if (!score) return "info";
  if (score >= 80) return "success";
  if (score >= 60) return "warning";
  return "danger";
};

const getQualityTag = (level) => {
  const map = {
    优秀: "success",
    良好: "success",
    一般: "warning",
    较差: "danger",
    差: "danger",
  };
  return map[level] || "info";
};

const getAdvicePriority = (priority) => {
  const map = {
    high: "danger",
    medium: "warning",
    low: "info",
  };
  return map[priority] || "info";
};

// ============ 数据加载 ============

const loadData = () => {
  if (!queryParams.userId) {
    ElMessage.warning(t("msg.sleep.message.missingUser"));
    return;
  }
  loading.value = true;

  api
    .getSleepRecordList(queryParams)
    .then((res) => {
      sleepRecords.value = res.list || [];
      total.value = res.total || 0;
    })
    .catch((err) => {
      console.error(err);
      ElMessage.error(t("msg.sleep.message.fetchFail"));
    })
    .finally(() => {
      loading.value = false;
    });
};

const loadStatistics = () => {
  if (!queryParams.userId) return;

  api
    .getSleepStatistics({ userId: Number(queryParams.userId), period: "week" })
    .then((res) => {
      if (res) {
        statistics.value = {
          avgSleepDuration: res.avgSleepDuration || 0,
          avgSleepQuality: res.avgSleepQuality || 0,
          avgSleepEfficiency: res.avgSleepEfficiency || 0,
          recordedDays: res.recordedDays || 0,
        };
        weekRecordCount.value = res.recordedDays || 0;
      }
    })
    .catch((err) => {
      console.error(err);
    });
};

const loadTrendData = () => {
  if (!queryParams.userId) return;
  trendLoading.value = true;

  const days = trendPeriod.value === "week" ? 7 : 30;
  const endDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
  const startDate = dayjs()
    .subtract(days - 1, "day")
    .format("YYYY-MM-DD HH:mm:ss");

  const trendParams = {
    userId: Number(queryParams.userId),
    startTime: startDate,
    endTime: endDate,
  };
  console.log("Trend API params:", JSON.stringify(trendParams));

  api
    .getSleepTrend(trendParams)
    .then((res) => {
      if (res) {
        renderTrendChart(res);
      }
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      trendLoading.value = false;
    });
};

const renderTrendChart = (data) => {
  if (!trendChartRef.value) return;

  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value);
  }

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
    },
    legend: {
      data: [
        t("msg.sleep.chart.durationMinutes"),
        t("msg.sleep.chart.quality"),
      ],
      top: 10,
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      data: data.dates || [],
      axisLabel: { rotate: 30 },
    },
    yAxis: [
      {
        type: "value",
        name: t("msg.sleep.chart.yDuration"),
        min: 0,
        max: 600,
        position: "left",
      },
      {
        type: "value",
        name: t("msg.sleep.chart.yQuality"),
        min: 0,
        max: 100,
        position: "right",
      },
    ],
    series: [
      {
        name: t("msg.sleep.chart.durationMinutes"),
        type: "bar",
        data: data.durations || [],
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "#667eea" },
            { offset: 1, color: "#764ba2" },
          ]),
          borderRadius: [4, 4, 0, 0],
        },
      },
      {
        name: t("msg.sleep.chart.quality"),
        type: "line",
        yAxisIndex: 1,
        data: data.qualities || [],
        smooth: true,
        lineStyle: { color: "#f5576c", width: 2 },
        itemStyle: { color: "#f5576c" },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: "rgba(245, 87, 108, 0.3)" },
            { offset: 1, color: "rgba(245, 87, 108, 0)" },
          ]),
        },
      },
    ],
  };

  trendChart.setOption(option);
};

const loadAdvice = () => {
  if (!queryParams.userId) return;
  adviceLoading.value = true;

  api
    .getSleepAdvice({ userId: Number(queryParams.userId) })
    .then((res) => {
      adviceList.value = res || [];
    })
    .catch((err) => {
      console.error(err);
    })
    .finally(() => {
      adviceLoading.value = false;
    });
};

// ============ 搜索与筛选 ============

const handleSearch = () => {
  queryParams.pageNum = 1;
  loadData();
};

const handleDateChange = () => {
  if (dateRange.value && dateRange.value.length === 2) {
    // 后端需要带时间的日期格式
    queryParams.startTime = dateRange.value[0] + " 00:00:00";
    queryParams.endTime = dateRange.value[1] + " 23:59:59";
  } else {
    queryParams.startTime = "";
    queryParams.endTime = "";
  }
  queryParams.pageNum = 1;
  loadData();
};

const clearDateRange = () => {
  dateRange.value = [];
  queryParams.startTime = "";
  queryParams.endTime = "";
  queryParams.pageNum = 1;
  loadData();
  ElMessage.success(t("msg.sleep.date.cleared"));
};

// ============ 睡眠记录操作 ============

const openRecordDialog = (mode, item = null) => {
  recordAction.value = mode;
  recordDialogVisible.value = true;

  // 重置表单
  Object.assign(recordForm, {
    id: null,
    userId: Number(queryParams.userId),
    recordDate: dayjs().format("YYYY-MM-DD"),
    bedTime: dayjs().subtract(1, "day").format("YYYY-MM-DD") + " 22:30:00",
    wakeUpTime: dayjs().format("YYYY-MM-DD") + " 06:30:00",
    fallAsleepTime: "",
    sleepDuration: 480,
    deepSleepDuration: null,
    lightSleepDuration: null,
    remSleepDuration: null,
    awakeDuration: null,
    sleepQualityScore: 80,
    sleepEfficiency: null,
    sleepLatency: null,
    moodBeforeBed: "",
    activityBeforeBed: "",
    caffeineIntake: false,
    alcoholIntake: false,
    medicationIntake: false,
    wakeUpCount: 0,
    nightmare: false,
    snoring: false,
    sleepTalking: false,
    teethGrinding: false,
    morningMood: "",
    morningEnergy: "",
    difficultyWakingUp: "",
    note: "",
  });

  if (mode === "edit" && item) {
    api.getSleepRecordById({ id: item.id }).then((res) => {
      Object.assign(recordForm, res);
    });
  }
};

const closeRecordDialog = () => {
  recordDialogVisible.value = false;
  recordFormRef.value?.resetFields();
};

const onRecordSubmit = () => {
  recordFormRef.value?.validate((valid) => {
    if (!valid) return;

    // 验证时间逻辑
    if (dayjs(recordForm.wakeUpTime).isBefore(dayjs(recordForm.bedTime))) {
      ElMessage.warning(t("msg.sleep.message.wakeBeforeBed"));
      return;
    }

    // 验证入睡时间逻辑
    if (recordForm.fallAsleepTime) {
      const fallAsleepMoment = dayjs(recordForm.fallAsleepTime);
      const bedTimeMoment = dayjs(recordForm.bedTime);
      const wakeUpMoment = dayjs(recordForm.wakeUpTime);

      if (fallAsleepMoment.isBefore(bedTimeMoment)) {
        ElMessage.warning(t("msg.sleep.message.fallBeforeBed"));
        return;
      }

      if (fallAsleepMoment.isAfter(wakeUpMoment)) {
        ElMessage.warning(t("msg.sleep.message.fallAfterWake"));
        return;
      }
    }

    // 自动计算睡眠时长
    if (recordForm.bedTime && recordForm.wakeUpTime) {
      const duration = dayjs(recordForm.wakeUpTime).diff(
        dayjs(recordForm.bedTime),
        "minute"
      );
      if (duration > 0) {
        recordForm.sleepDuration = duration;
      }
    }

    submitLoading.value = true;

    api
      .saveSleepRecord(recordForm)
      .then(() => {
        ElMessage.success(
          recordAction.value === "add"
            ? t("msg.sleep.message.addSuccess")
            : t("msg.sleep.message.updateSuccess")
        );
        recordDialogVisible.value = false;
        loadData();
        loadStatistics();
        loadTrendData();
      })
      .catch((err) => {
        console.error(err);
        ElMessage.error(t("msg.sleep.message.opFail"));
      })
      .finally(() => {
        submitLoading.value = false;
      });
  });
};

const handleDelete = (item) => {
  ElMessageBox.confirm(
    t("msg.sleep.message.deleteConfirm", { date: item.recordDate }),
    t("msg.sleep.message.deleteTitle"),
    {
      confirmButtonText: t("msg.sleep.record.delete"),
      cancelButtonText: t("msg.universal.cancel"),
      type: "warning",
    }
  )
    .then(() => {
      api
        .deleteSleepRecord({ id: item.id })
        .then(() => {
          ElMessage.success(t("msg.sleep.message.deleteSuccess"));
          loadData();
          loadStatistics();
          loadTrendData();
        })
        .catch(() => {
          ElMessage.error(t("msg.sleep.message.deleteFail"));
        });
    })
    .catch(() => {});
};

// ============ 睡眠目标操作 ============

const openGoalDialog = () => {
  goalDialogVisible.value = true;
  loadGoalData();
};

const loadGoalData = () => {
  if (!queryParams.userId) return;

  // 获取目标或模板
  api
    .getSleepGoalOrTemplate({ userId: Number(queryParams.userId) })
    .then((res) => {
      if (res) {
        if (res.hasGoal && res.goal) {
          Object.assign(goalForm, res.goal);
        } else if (res.template) {
          Object.assign(goalForm, res.template);
        }
        goalForm.userId = Number(queryParams.userId);
      }
    })
    .catch((err) => {
      console.error(err);
    });

  // 获取达成情况
  api
    .getSleepGoalAchievement({ userId: Number(queryParams.userId) })
    .then((res) => {
      goalAchievement.value = res || null;
    })
    .catch((err) => {
      console.error(err);
    });
};

const closeGoalDialog = () => {
  goalDialogVisible.value = false;
};

const onGoalSubmit = () => {
  goalFormRef.value?.validate((valid) => {
    if (!valid) return;

    goalSubmitLoading.value = true;
    goalForm.userId = Number(queryParams.userId);

    api
      .saveSleepGoal(goalForm)
      .then(() => {
        ElMessage.success(t("msg.sleep.goal.saveSuccess"));
        goalDialogVisible.value = false;
      })
      .catch((err) => {
        console.error(err);
        ElMessage.error(t("msg.sleep.goal.saveFail"));
      })
      .finally(() => {
        goalSubmitLoading.value = false;
      });
  });
};

const resetGoal = () => {
  ElMessageBox.confirm(
    t("msg.sleep.goal.resetConfirm"),
    t("msg.sleep.goal.resetTitle"),
    {
      confirmButtonText: t("msg.universal.confirm"),
      cancelButtonText: t("msg.universal.cancel"),
      type: "warning",
    }
  )
    .then(() => {
      api
        .resetSleepGoal({ userId: Number(queryParams.userId) })
        .then(() => {
          ElMessage.success(t("msg.sleep.goal.resetSuccess"));
          loadGoalData();
        })
        .catch((err) => {
          console.error(err);
          ElMessage.error(t("msg.sleep.goal.resetFail"));
        });
    })
    .catch(() => {});
};

// ============ 生命周期 ============

onMounted(async () => {
  let uid = currentUserId.value;

  // 如果 store 中没有 userID，尝试通过 userName 获取
  if (!uid && store.state.userName) {
    try {
      const res = await api.getUserData({
        query: store.state.userName,
        pageNum: 1,
        pageSize: 1,
      });
      if (res.list && res.list.length > 0) {
        uid = res.list[0].id;
        // 保存到 store 中，方便其他页面使用
        store.setUserID(uid);
      }
    } catch (e) {
      console.error("获取当前用户信息失败", e);
    }
  }

  if (uid) {
    queryParams.userId = uid;

    // 管理员：保证下拉框能显示当前用户 label（并可预加载一批用户）
    if (isAdmin.value) {
      await ensureUserOption(uid);
      remoteSearchUser(""); // 可选：预加载第一页，打开下拉时更顺滑
    }
    loadData();
    loadStatistics();
    loadAdvice();

    await nextTick();
    loadTrendData();

    // 监听窗口大小变化
    window.addEventListener("resize", () => {
      trendChart?.resize();
    });
  } else {
    ElMessage.warning(t("msg.sleep.message.missingUser"));
  }
});

onUnmounted(() => {
  if (trendChart) {
    trendChart.dispose();
    trendChart = null;
  }
  window.removeEventListener("resize", () => {
    trendChart?.resize();
  });
});

console.log(queryParams.userId);
</script>

<style scoped lang="less">
.page-sleep {
  padding: 24px;
  background-color: #f2f4f7;
  min-height: calc(100vh - 48px);

  // 顶部标题栏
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

      h2 {
        font-size: 20px;
        font-weight: 600;
        margin: 0;
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }

      .user-select {
        margin-left: 12px;
      }
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }
  }

  // 统计卡片
  .stat-cards {
    margin-bottom: 24px;

    .stat-card {
      border-radius: 12px;
      border: none;

      :deep(.el-card__body) {
        display: flex;
        align-items: center;
        padding: 20px;
      }

      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #fff;
        margin-right: 16px;
        flex-shrink: 0;
      }

      .stat-info {
        flex: 1;

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #1d2129;

          .unit {
            font-size: 14px;
            font-weight: 400;
            color: #909399;
            margin-left: 4px;
          }
        }

        .stat-label {
          font-size: 13px;
          color: #909399;
          margin-top: 4px;
        }
      }
    }
  }

  // 图表区域
  .chart-section {
    margin-bottom: 24px;

    .chart-card,
    .advice-card {
      border-radius: 12px;
      height: 100%;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 16px;
      font-weight: 600;
      color: #1d2129;
    }

    .chart-container {
      height: 300px;
    }

    .advice-list {
      max-height: 300px;
      overflow-y: auto;

      .empty-advice {
        padding: 40px 0;
      }

      .advice-item {
        display: flex;
        align-items: flex-start;
        padding: 12px 0;
        border-bottom: 1px solid #f0f2f5;

        &:last-child {
          border-bottom: none;
        }

        .advice-content {
          margin-left: 12px;
          flex: 1;

          .advice-title {
            font-weight: 600;
            color: #1d2129;
            margin-bottom: 4px;
          }

          .advice-desc {
            font-size: 13px;
            color: #606266;
            line-height: 1.5;
          }
        }
      }
    }
  }

  // 筛选栏
  .filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #ffffff;
    padding: 16px 20px;
    border-radius: 12px;
    margin-bottom: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);

    .date-nav {
      display: flex;
      align-items: center;
    }
  }

  // 记录列表卡片
  .record-list-card {
    border-radius: 12px;
    overflow: hidden;

    .card-header {
      display: flex;
      align-items: center;
      font-size: 16px;
      font-weight: 600;
      color: #1d2129;
    }
  }

  // 空状态
  .empty-state {
    text-align: center;
    padding: 60px 0;
  }

  .empty-tip {
    margin-top: 12px;
    color: #909399;
    font-size: 14px;
  }

  // 记录项卡片
  .record-items {
    padding: 8px 0 20px;
  }

  .record-item {
    cursor: pointer;
    transition: all 0.3s ease;
    border-radius: 8px;
    margin-bottom: 16px;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08) !important;

      .record-actions {
        opacity: 1;
      }
    }
  }

  .record-content-wrapper {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    width: 100%;
  }

  .record-main {
    flex: 1;
  }

  .record-header {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    flex-wrap: wrap;
    gap: 8px;

    .record-date {
      font-weight: 600;
      font-size: 16px;
      color: #1d2129;
    }
  }

  .record-details {
    .detail-row {
      display: flex;
      gap: 24px;
      margin-bottom: 10px;
      flex-wrap: wrap;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;

      .label {
        color: #909399;
      }

      .value {
        color: #1d2129;
        font-weight: 500;
      }
    }

    .meta-info {
      display: flex;
      gap: 20px;
      color: #909399;
      font-size: 13px;
      flex-wrap: wrap;
      margin-top: 8px;

      span {
        display: flex;
        align-items: center;
        gap: 4px;
      }
    }

    .note {
      margin-top: 10px;
      padding: 10px 12px;
      background-color: #f5f7fa;
      border-radius: 6px;
      font-size: 13px;
      color: #606266;
      line-height: 1.5;
    }
  }

  .record-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.3s ease;
    margin-left: 12px;
  }

  // 分页
  .pagination-container {
    margin-top: 24px;
    display: flex;
    justify-content: flex-end;
  }

  // 间距
  .ml-2 {
    margin-left: 8px;
  }

  .mr-2 {
    margin-right: 8px;
  }

  // 表单提示
  .form-tip {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }

  // 目标达成统计
  .achievement-stats {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 12px;
    padding: 20px;
    margin-top: 16px;

    .achievement-item {
      text-align: center;

      .achievement-value {
        font-size: 24px;
        font-weight: 700;
        color: #fff;

        &.text-success {
          color: #43e97b;
        }
      }

      .achievement-label {
        font-size: 13px;
        color: rgba(255, 255, 255, 0.8);
        margin-top: 4px;
      }
    }
  }

  // Element Plus 深度样式
  :deep(.el-timeline) {
    padding-left: 10px;
  }

  :deep(.el-timeline-item__node) {
    width: 16px;
    height: 16px;
  }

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

  :deep(.el-divider__text) {
    font-size: 13px;
    color: #909399;
  }

  :deep(.el-form-item) {
    margin-bottom: 18px;
  }
}
</style>
