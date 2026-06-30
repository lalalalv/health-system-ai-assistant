<!-- 文件：src/views/Main.vue -->
<script setup>
import CommonAside from "../components/CommonAside.vue";
import CommonHeader from "../components/CommonHeader.vue";
import CommonTab from "../components/CommonTab.vue";
</script>

<template>
  <div class="common-layout">
    <keep-alive>
      <el-container class="lay-container">
        <!-- 侧边栏：固定 200px，不参与拉伸 -->
        <common-aside class="my-aside" />

        <!-- 主体区：整个剩余宽度都给它 -->
        <el-container class="main-container">
          <el-header class="el-header">
            <common-header />
          </el-header>
          <common-tab />
          <el-main class="right-main">
            <router-view />
          </el-main>
        </el-container>
      </el-container>
    </keep-alive>
  </div>
</template>

<style scoped lang="less">
// 外层撑满
.common-layout,
.lay-container {
  height: 100%;
  display: flex; // 确保是 flex 容器
}

// 侧边栏：固定宽度，不会随着容器伸缩
// .my-aside {
//   flex: 0 0 200px; // 等同于 width:200px; flex-shrink:0
// }

// 主体区：垂直方向 flex 布局，水平方向占剩余
.main-container {
  display: flex;
  flex-direction: column;
  flex: 1; // 占满 lay-container 剩余空间
}

// body header 保持原样
.el-header {
  background-color: rgb(106.8, 108.9, 113.1);
}

// 内容区自动撑满剩余，滚动溢出
.right-main {
  flex: 1;
  overflow: auto;
}
</style>
