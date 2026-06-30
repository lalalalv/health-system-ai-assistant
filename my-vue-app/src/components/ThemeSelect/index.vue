<script setup>
import { computed } from "vue";
import { ElMessage } from "element-plus";
import { useAllDataStore } from "@/stores";
import { THEME_MAP } from "@/theme";
import themeIcon from "@/assets/svg/change-theme.svg";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const props = defineProps({
  effect: { type: String, default: "dark" },
});

const store = useAllDataStore();

const themeList = Object.values(THEME_MAP);
const currentTheme = computed(() => store.state.theme);

const tooltipContent = computed(() => t("msg.navBar.themeChange"));

// el-dropdown 的 command 回调
const handleSetTheme = (key) => {
  if (key === currentTheme.value) return;
  store.setTheme(key);
  ElMessage.success(t("msg.theme.themeColorChange"));
};

// 颜色名映射到 i18n key
const themeNameKeyMap = {
  default: "msg.theme.defaultColor",
  green: "msg.theme.green",
  orange: "msg.theme.orange",
  purple: "msg.theme.purple",
  dark: "msg.theme.black",
};

function getThemeLabel(key) {
  const i18nKey = themeNameKeyMap[key] || themeNameKeyMap.default;
  return t(i18nKey);
}
</script>

<template>
  <el-dropdown trigger="click" @command="handleSetTheme">
    <div>
      <el-tooltip
        :content="tooltipContent"
        :effect="props.effect"
        placement="bottom"
      >
        <span class="theme-trigger">
          <img :src="themeIcon" alt="theme" class="theme-icon" />
        </span>
      </el-tooltip>
    </div>

    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item
          v-for="item in themeList"
          :key="item.key"
          :command="item.key"
          :disabled="item.key === currentTheme"
        >
          <div class="theme-item">
            <span class="block aside" :style="{ background: item.asideBg }" />
            <span class="block primary" :style="{ background: item.primary }" />
            <span class="label">{{ getThemeLabel(item.key) }}</span>
          </div>
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<style scoped lang="less">
.theme-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.theme-icon {
  width: 40px;
  height: 40px;
  display: block;
  // 如果 header 背景是深色，保持白色图标
  filter: brightness(0) invert(1);
}

.theme-item {
  display: inline-flex;
  align-items: center;

  .block {
    width: 14px;
    height: 14px;
    border-radius: 3px;
  }
  .aside {
    margin-right: 2px;
  }
  .primary {
    margin: 0 4px;
  }
  .label {
    font-size: 13px;
    white-space: nowrap;
  }
}
</style>
