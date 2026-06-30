// src/router/index.js
import { createRouter, createWebHashHistory } from "vue-router";
import { useAllDataStore } from "@/stores";

// 静态路由配置
const routes = [
  {
    path: "/login",
    name: "login",
    component: () => import("@/views/Login.vue"),
  },
  {
    path: "/ai",
    name: "ai",
    component: () => import("@/views/AIAssistant.node.vue")
  },
  {
    path: "/",
    name: "main",
    component: () => import("@/views/Main.vue"),
    redirect: "/home",
    children: [
      // 直接访问 /admin 时，重定向到 /admin/role
      {
        path: "/admin",
        redirect: "/admin/role",
      },
      // 直接访问 /sport 时，重定向到 /sport/plan
      {
        path: "/sport",
        redirect: "/sport/plan",
      },
      {
        path: "/announcement",
        redirect: "/announcement/list",
      },
      // 动态路由会在登录后由 store.addMenu(router) 注入
    ],
    meta: { keepAlive: true },
  },
  {
    path: "/404",
    name: "404",
    component: () => import("@/views/404.vue"),
  },
  // 任意未命中路径，重定向到 404
  {
    path: "/:pathMatch(.*)*",
    redirect: "/404",
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// 全局前置守卫：普通用户禁止访问 /user 开头的路由
router.beforeEach((to, from, next) => {
  const store = useAllDataStore();

  // 如果访问 /user 或其子路由，且不是超级管理员
  if (to.path.endsWith("/user") && store.state.role !== "超级管理员") {
    return next("/404");
  }

  // 其它情况放行
  next();
});

export default router;