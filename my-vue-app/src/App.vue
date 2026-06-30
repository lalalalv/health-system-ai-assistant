<script setup></script>

<template>
  <RouterView v-slot="{ Component }">
    <Transition name="fade-slide" mode="out-in">
      <component :is="Component" :key="$route.fullPath" />
    </Transition>
  </RouterView>
</template>

<style lang="less">
#app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}
/* 进入 & 离开时都需要过渡 */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease-in-out;
}

/* 初始进入状态 & 离开结束状态 */
.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0.1;
  transform: translateX(10px);
}

/* 进入结束状态 & 离开初始状态（可选写，默认就是正常位置和不透明） */
.fade-slide-enter-to,
.fade-slide-leave-from {
  opacity: 0.5;
  transform: translateX(0);
}
</style>
