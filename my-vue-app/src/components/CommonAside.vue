<template>
  <div class="common-aside" id="guide-aside" :style="{ width: asideWidth }">
    <div>
      <div v-if="!isCollapsed" class="logo">
        <el-icon> <component :is="House" class="icon" /></el-icon>
        <h3>{{ $t("msg.menu.system") }}</h3>
      </div>
      <div v-else class="logo">
        <el-icon> <component :is="Right" class="icon" /></el-icon>
        <h3 :style="enCollapse ? 'font-size:12px' : ''">
          {{ $t("msg.menu.expand") }}
        </h3>
      </div>
    </div>
    <el-menu
      :collapse="isCollapsed"
      :default-active="activePath"
      :width="100"
      class="menu"
      :class="[isCollapsed ? `collapse-aside` : '']"
      background-color="var(--app-aside-bg)"
      text-color="var(--el-color-white)"
      active-text-color="var(--el-color-success)"
      router
    >
      <template v-for="item in flatMenu" :key="item.path">
        <!-- 2. 无子菜单项 -->
        <el-menu-item
          v-if="item.children.length === 0"
          :index="item.path"
          @click="onSelect(item)"
        >
          <component :is="item.icon" class="icon" />
          <span>{{ item.label }}</span>
        </el-menu-item>

        <!-- 3. 有子菜单项 -->
        <el-sub-menu v-else :index="item.path">
          <template #title>
            <component :is="item.icon" class="icon" />
            <span>{{ item.label }}</span>
          </template>
          <template v-for="sub in item.children" :key="sub.path">
            <el-menu-item :index="sub.path" @click="onSelect(sub)">
              <el-icon class="icon">
                <component :is="sub.icon" />
              </el-icon>
              <span>{{ sub.label }}</span>
            </el-menu-item>
          </template>
        </el-sub-menu>
      </template>
    </el-menu>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useAllDataStore } from "@/stores";
import {
  House,
  Right,
  Setting,
  User,
  Key,
  Collection,
  Ticket,
  DataAnalysis,
  Notification,
  ChatDotSquare,
  Menu as MenuIcon,
  Notebook,
  DocumentChecked,
  BellFilled,
  FirstAidKit,
  Monitor,
  Platform,
} from "@element-plus/icons-vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const store = useAllDataStore();
const router = useRouter();
const route = useRoute();
const isEn = ref(false);

function ensureEn() {
  if (store.state.language === "en") {
    isEn.value = true;
  } else {
    isEn.value = false;
  }
  return isEn.value;
}
const isCollapsed = computed(() => store.state.isCollapse);
const asideWidth = computed(() => (isCollapsed.value ? "64px" : "180px"));
const activePath = computed(() => route.path);
const enCollapse = computed(() => ensureEn());

// 根据 path 选图标
function pickIcon(path) {
  switch (path) {
    case "/admin":
      return Setting;
    case "/admin/user":
      return User;
    case "/admin/role":
      return Key;
    case "/sport":
      return Collection;
    case "/sport/plan":
      return Ticket;
    case "/sport/calorie":
      return DataAnalysis;
    case "/announcement":
      return Notification;
    case "/announcement/list":
      return ChatDotSquare;
    case "/schedule":
      return Notebook;
    case "/schedule/manage":
      return DocumentChecked;
    case "/warning":
      return BellFilled;
    case "/warning/alertcenter":
      return FirstAidKit;

    case "/sleepManage":
      return Platform;
    case "/sleepManage/sleep":
      return Monitor;
    default:
      return MenuIcon;
  }
}

// 根据 path 映射到语言 key
const menuTitleMap = {
  "/home": "menu.home",

  "/admin": "menu.permission",
  "/admin/user": "menu.userList",
  "/admin/role": "menu.roleList",

  "/sport": "menu.sportManage",
  "/sport/plan": "menu.sportPlan",
  "/sport/calorie": "menu.calorie",
  "/announcement": "menu.announcement",
  "/announcement/list": "menu.list",
  "/schedule": "menu.ScheduleManagement",
  "/schedule/manage": "menu.ScheduleManagement",
  "/warning": "menu.HealthAlert",
  "/warning/alertcenter": "menu.HealthAlertCenter",
  "/sleepManage": "menu.SleepManagement",
  "/sleepManage/sleep": "menu.SleepManagement",
};

function getLabelByPath(path, fallback) {
  const key = menuTitleMap[path];
  return key ? t("msg." + key) : fallback || "";
}

// 构造菜单：同时生成 name, path, label, icon, children
const flatMenu = computed(() =>
  (store.state.menuList || []).map((item = {}) => {
    const parentPath = item.path || "";
    const rawLabel = item.title || item.label || item.name || "";
    const name = parentPath;

    const rawSubs = Array.isArray(item.children)
      ? item.children
      : Array.isArray(item.slist)
      ? item.slist
      : [];

    const children = rawSubs.map((sub = {}) => {
      const childRaw = sub.path || "";
      const childRel = childRaw.replace(/^\//, "");
      const fullPath =
        parentPath && childRel
          ? `${parentPath.replace(/\/$/, "")}/${childRel}`
          : childRaw || parentPath;

      const sRawLabel = sub.title || sub.label || sub.name || "";

      return {
        name: fullPath,
        path: fullPath,
        // 子菜单 label 国际化
        label: getLabelByPath(fullPath, sRawLabel),
        icon: pickIcon(fullPath),
      };
    });

    return {
      name,
      path: parentPath,
      // 父菜单 label 国际化
      label: getLabelByPath(parentPath, rawLabel),
      icon: pickIcon(parentPath),
      children,
    };
  })
);

function onSelect(menu) {
  // 1. 写入标签数据
  store.selectMenu({
    name: menu.name,
    path: menu.path,
    label: menu.label,
  });
  // 2. 跳转
  router.push(menu.path);
}
</script>

<style scoped lang="less">
.common-aside {
  background: var(--app-aside-bg);
  height: 100%;
  transition: width 0.8s ease;

  .logo {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 16px 0;
    color: var(--el-color-white);
    h3 {
      margin-left: 8px;
      font-size: 16px;
    }
  }
  .menu {
    border-right: none;
    .icon {
      width: 18px;
      height: 18px;
      margin-right: 8px;
    }
  }
}
</style>
