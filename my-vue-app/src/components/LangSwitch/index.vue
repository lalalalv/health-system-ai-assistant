<script setup>
import { computed } from "vue";
import { House } from "@element-plus/icons-vue";

import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import { useAllDataStore } from "@/stores";
import languageIcon from "@/assets/svg/language.svg";

const props = defineProps({
  effect: { type: String, default: "dark" },
});

const store = useAllDataStore();
const { t, locale } = useI18n();

const language = computed(() => store.state.language);

const langContent = computed(() => t("msg.navBar.lang"));

const handleSetLanguage = (lang) => {
  if (lang === language.value) return;

  locale.value = lang; // 切换 i18n
  store.setLanguage(lang); // 切换 Pinia
  ElMessage.success(t("msg.toast.switchLangSuccess"));
};
</script>

<template>
  <el-dropdown trigger="click" @command="handleSetLanguage">
    <div>
      <el-tooltip :content="langContent" :effect="effect" placement="bottom">
        <span class="lang-trigger">
          <img :src="languageIcon" alt="language" class="lang-icon" />
        </span>
      </el-tooltip>
    </div>
    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="zh" :disabled="store.state.language === 'zh'"
          >中文</el-dropdown-item
        >
        <el-dropdown-item command="en" :disabled="store.state.language === 'en'"
          >English</el-dropdown-item
        >
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>
<style scoped lang="less">
.lang-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.lang-icon {
  width: 40px;
  height: 40px;
  display: block;
  filter: brightness(0) invert(1);
}
</style>
