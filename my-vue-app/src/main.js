// src/main.js
import { createApp } from "vue";
import App from "./App.vue";
import "@/assets/less/index.less";
import router from "./router";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import * as Icons from "@element-plus/icons-vue";
import { createPinia } from "pinia";
import { useAllDataStore } from "@/stores";
import config from "@/config";
import i18n from "./i18n";

if (config.env === "development" && config.mock) {
  import("@/api/mock.js");
}

const app = createApp(App);
app.use(i18n);
const pinia = createPinia();
app.use(pinia);
app.use(ElementPlus);

// 先拿到 Store，再写守卫
const store = useAllDataStore();

router.beforeEach((to) => {
  if ((to.path !== "/login") && !store.state.token) {
    return { name: "login" };
  }
  const exists = router.getRoutes().some((r) => r.path === to.path);
  if (!exists) {
    return { name: "404" };
  }
});

app.config.globalProperties.$api = await import("@/api/api").then(
  (m) => m.default
);

// 刷新时恢复动态路由
store.addMenu(router, "refresh");
app.use(router).mount("#app");

Object.entries(Icons).forEach(([key, comp]) => {
  app.component(key, comp);
});

console.log("MODE=", import.meta.env.MODE);
console.log("BASE_API=", config.baseApi);
