<script setup>
import { ref, computed } from "vue";
import introduceIcon from "@/assets/svg/introduce.svg";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const dialogVisible = ref(false);
const boardContent = computed(() => t("msg.navBar.board"));

function openBoard() {
  dialogVisible.value = true;
}
</script>

<template>
  <div class="notice-board">
    <!-- 触发图标 -->
    <el-tooltip :content="boardContent" placement="bottom">
      <span class="notice-trigger" @click="openBoard">
        <img :src="introduceIcon" alt="notice" class="notice-icon" />
      </span>
    </el-tooltip>

    <!-- 象征性的空白公告板 -->
    <el-dialog
      v-model="dialogVisible"
      width="480px"
      :show-close="true"
      top="12vh"
      :title="$t('msg.board.title')"
    >
      <div class="notice-content">
        <!-- 这里先留空，真的就一个空白告示栏 -->
      </div>
    </el-dialog>
  </div>
</template>

<style scoped lang="less">
.notice-board {
  display: inline-flex;
  align-items: center;
}

.notice-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.notice-icon {
  width: 40px;
  height: 40px;
  display: block;
  filter: brightness(0) invert(1); // 保证在深色 header 上是白色
}

.notice-content {
  min-height: 160px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  background: #fafafa;
}
</style>
