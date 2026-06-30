<template>
  <div class="page-calorie user-container">
    <!-- 筛选时间区间 -->
    <div class="filter-bar">
      <el-date-picker
        v-model="range"
        type="daterange"
        :start-placeholder="$t('msg.calorie.filter.startPlaceholder')"
        :end-placeholder="$t('msg.calorie.filter.endPlaceholder')"
        @change="loadData"
      />
      <el-button type="primary" @click="loadData">
        {{ $t("msg.calorie.filter.refreshBtn") }}
      </el-button>
    </div>

    <!-- 卡路里图表 -->
    <div class="chart-container">
      <p v-if="!loading">
        {{ $t("msg.calorie.chart.emptyText") }}
      </p>
      <el-skeleton v-else rows="4" animated />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";


const { t } = useI18n();

const range = ref([]);
const loading = ref(false);

async function loadData() {
  loading.value = true;
  try {
    // TODO: 调用接口获取卡路里数据
    await new Promise((r) => setTimeout(r, 500));
  } catch (err) {
    ElMessage.error(t("msg.calorie.message.loadFail"));
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);
</script>

<style scoped lang="less">
.user-container,
.page-calorie {
  padding: 16px;
  display: flex;
  flex-direction: column;
  height: 100%;
}
.filter-bar {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}
.filter-bar :deep(.el-date-picker) {
  margin-right: 8px;
}
.chart-container {
  flex: 1;
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 24px;
  text-align: center;
}
</style>
