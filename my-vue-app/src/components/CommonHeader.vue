<template>
  <header class="common-header">
    <div class="left" id="guide-breadcrumb">
      <el-button size="small" @click="toggleCollapse">
        <component :is="menuIcon" class="icon" />
      </el-button>

      <el-breadcrumb separator="/" class="breadcrumb">
        <!-- 首页-->
        <el-breadcrumb-item to="/home">
          {{ $t("msg.navBar.home") }}
        </el-breadcrumb-item>

        <!-- 当前菜单：用动态计算的标题 -->
        <el-breadcrumb-item v-if="currentMenu" :to="currentMenu.path">
          <div style="cursor: pointer">{{ currentMenuLabel }}</div>
        </el-breadcrumb-item>
      </el-breadcrumb>
    </div>

    <div class="right" id="guide-tools">
      <!-- 引导 -->
      <div><Guide /></div>
      <!--公告板-->
      <div><NoticeBoard /></div>
      <!--主题色-->
      <div><ThemeSelect /></div>
      <!--国际化-->
      <div><LangSwitch /></div>
      <div class="lang-select">
        <el-dropdown>
          <div>
            <el-tooltip content="AI" effect="light" placement="bottom">
              <span class="lang-trigger" @click="processAI()">
                <img
                  class="img-icon"
                  src="../assets/svg/ChatBubbleLeftRight.svg"
                />
              </span>
            </el-tooltip>
          </div>
        </el-dropdown>
      </div>
      <el-dropdown trigger="click">
        <span class="avatar-wrapper">
          <el-tooltip :content="profileContent" placement="bottom">
            <img :src="getImageUrl('user')" alt="avatar" class="avatar" />
          </el-tooltip>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goProfile">
              {{ $t("msg.route.profile") }}
            </el-dropdown-item>
            <el-dropdown-item @click="logout" divided>
              {{ $t("msg.navBar.logout") }}
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </header>
</template>

<script setup>
defineOptions({ name: "CommonHeader" });

import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAllDataStore } from "@/stores";
import { useAssets } from "@/composables/useAssets";
import { useI18n } from "vue-i18n";
import { getMenuLabel } from "@/i18n/menuMap";
import LangSwitch from "@/components/LangSwitch/index.vue";
import ThemeSelect from "@/components/ThemeSelect/index.vue";
import NoticeBoard from "@/components/NoticeBoard/index.vue";
import Guide from "@/components/Guide/index.vue";

const { t } = useI18n();
const { getImageUrl } = useAssets();
const store = useAllDataStore();
const router = useRouter();

const profileContent = computed(() => t("msg.navBar.profile"));

const isCollapsed = computed(() => store.state.isCollapse);
const currentMenu = computed(() => store.state.currentMenu);

// 当前菜单在当前语言下的标题
const currentMenuLabel = computed(() => {
  const menu = currentMenu.value;
  if (!menu) return "";
  return getMenuLabel(menu.path, t, menu.label || menu.name || "");
});

const toggleCollapse = () => {
  store.state.isCollapse = !store.state.isCollapse;
};
const processAI = () => {
  router.push({ name: "ai" });
};
const logout = () => {
  store.clean();
  router.push("/login");
};

const goProfile = () => {
  router.push("/admin/role");
};

const menuIcon = "menu"; // 使用的图标名称
</script>

<style scoped lang="less">
.lang-select {
  filter: brightness(0.7) invert(1);
  display: flex;
}
.img-icon {
  width: 40px;
  height: 40px;
  display: block;
}
.img-icon:hover {
  cursor: pointer;
}

.common-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  background: rgb(106.8, 108.9, 113.1);
  height: 56px;
}

.left {
  display: flex;
  align-items: center;
  .breadcrumb {
    margin-left: 16px;
    color: #fff;
    :deep(span) {
      cursor: pointer;
      color: #fff !important;
    }
  }
}

.right {
  display: flex;
  gap: 20px;
  .avatar-wrapper {
    display: inline-block;
    cursor: pointer;
  }
  .avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    //filter: brightness(0) invert(1);
  }
}

.icon {
  width: 20px;
  height: 20px;
}
</style>
