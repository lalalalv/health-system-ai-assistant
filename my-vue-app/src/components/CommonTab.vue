<template>
  <div class="tags" id="guide-tags">
    <el-tag
      v-for="(tag, index) in tags"
      :key="tag.path"
      :closable="tag.path !== '/home'"
      :effect="route.path === tag.path ? 'dark' : 'plain'"
      @click="handleMenu(tag)"
      @close="handleClose(tag, index)"
      @contextmenu.prevent="onContextMenu($event, tag, index)"
    >
      {{ getTagLabel(tag) }}
    </el-tag>

    <ul
      v-if="contextMenuVisible"
      class="tag-context-menu"
      :style="{ left: menuPosition.x + 'px', top: menuPosition.y + 'px' }"
    >
      <li @click="closeRight">{{ $t("msg.tab.closeRight") }}</li>
      <li @click="closeOthers">{{ $t("msg.tab.closeOthers") }}</li>
    </ul>
  </div>
</template>

<script setup>
import { computed, ref, reactive, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAllDataStore } from "@/stores";
import { useI18n } from "vue-i18n";
import { getMenuLabel } from "../i18n/menuMap";

const { t } = useI18n();
const store = useAllDataStore();
const tags = computed(() => store.state.tags);
const route = useRoute();
const router = useRouter();

//右键菜单状态
const contextMenuVisible = ref(false);
const menuPosition = reactive({ x: 0, y: 0 });
const currentTag = ref(null);
const currentIndex = ref(-1);

// 根据 tag 计算当前语言下的标题
const getTagLabel = (tag) =>
  getMenuLabel(tag.path, t, tag.label || tag.name || tag.path);

// 点击标签，切换页面
function handleMenu(tag) {
  router.push(tag.path);
  store.selectMenu(tag);
}

// 关闭标签
function handleClose(tag, index) {
  store.updateTags(tag);
  // 如果关闭的不是当前激活的，不做导航
  if (tag.path !== route.path) return;

  const newTags = store.state.tags;
  if (!newTags.length) {
    router.push("/home");
    store.selectMenu({
      name: "home",
      path: "/home",
      label: t("msg.menu.home"),
    });
    return;
  }
  const newIndex = index >= newTags.length ? newTags.length - 1 : index;
  const next = newTags[newIndex];
  router.push(next.path);
  store.selectMenu(next);
}

// 打开右键菜单
function onContextMenu(e, tag, index) {
  contextMenuVisible.value = true;
  currentTag.value = tag;
  currentIndex.value = index;
  menuPosition.x = e.clientX;
  menuPosition.y = e.clientY;
}

// 隐藏右键菜单
function hideContextMenu() {
  contextMenuVisible.value = false;
}

// 关闭右侧标签
function closeRight() {
  const all = store.state.tags;
  const idx = currentIndex.value;

  // 保留当前及左侧的标签
  const remain = all.slice(0, idx + 1);

  store.state.tags = remain;

  // 如果当前路由被关掉了，跳到最后一个标签
  if (!remain.find((t) => t.path === route.path)) {
    const last = remain[remain.length - 1] || {
      name: "home",
      path: "/home",
      label: t("msg.menu.home"),
    };
    router.push(last.path);
    store.selectMenu(last);
  }
  hideContextMenu();
}

// 关闭其他标签（保留首页 + 当前标签）
function closeOthers() {
  const all = store.state.tags;
  const cur = currentTag.value;
  const remain = all.filter((t) => t.path === "/home" || t.path === cur.path);

  store.state.tags = remain;

  // 确保最终跳到当前标签
  if (cur && route.path !== cur.path) {
    router.push(cur.path);
    store.selectMenu(cur);
  }
  hideContextMenu();
}

onMounted(() => {
  window.addEventListener("click", hideContextMenu);
});
</script>

<style scoped lang="less">
.tags {
  margin: 20px 0 0 20px;
  .el-tag {
    margin-right: 10px;
    cursor: pointer;
  }

  //右键菜单
  .tag-context-menu {
    position: fixed;
    z-index: 3000;
    background: #fff;
    border: 1px solid #dcdfe6;
    border-radius: 8px;
    padding: 4px 0;
    list-style: none;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.2);
    min-width: 140px;

    li {
      padding: 6px 16px;
      font-size: 15px;
      cursor: pointer;
      white-space: nowrap;
      text-align: center;
      &:hover {
        background-color: #f5f7fa;
      }
    }
  }
}
</style>
