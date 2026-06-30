// src/stores/index.js
import { defineStore } from "pinia";
import { ref, watch } from "vue";
import { THEME_MAP } from "@/theme";

function initState() {
  return {
    isCollapse: false,
    tags: [{ path: "/home", name: "home", label: "首页", icon: "home" }],
    currentMenu: null,
    menuList: [],
    token: "",
    routerList: [],
    userName: "",
    userID: "",
    loginTime: "",
    role: "普通用户",
    language: localStorage.getItem("language") || "zh",
    theme: localStorage.getItem("theme") || "default",
  };
}

export const useAllDataStore = defineStore("allData", () => {
  const state = ref(initState());

  // 初始化时根据 state 里的 theme 应用一次
  applyTheme(state.value.theme);

  // 保存到 localStorage
  watch(
    () => state.value,
    (val) => {
      if (val.token) localStorage.setItem("store", JSON.stringify(val));
    },
    { deep: true },
  );

  function selectMenu(val) {
    // 首页不作为 currentMenu
    if (val.path === "/home") {
      state.value.currentMenu = null;
    } else {
      state.value.currentMenu = val;
    }

    const exists = state.value.tags.some((t) => t.path === val.path);
    if (!exists) {
      state.value.tags.push({
        name: val.name,
        path: val.path,
        label: val.label,
      });
    }
  }
  function setRole(role) {
    state.value.role = role;
  }
  function updateTags(tag) {
    state.value.tags = state.value.tags.filter((t) => t.name !== tag.name);
  }

  function updateMenuList(list, userName) {
    state.value.menuList = list;
    state.value.userName = userName;
    if (state.value.role === "普通用户") {
      // 检查顶层或二级里是否已经有 /role
      const exists =
        list.some((item) => item.path === "/role") ||
        list.some((item) => {
          const subs = Array.isArray(item.slist)
            ? item.slist
            : Array.isArray(item.children)
              ? item.children
              : [];
          return subs.some((sub) => sub.path === "/role");
        });

      if (!exists) {
        state.value.menuList.push({
          path: "/role",
          url: "role",
          title: "个人中心",
        });
      }
    }
  }

  function setAuth(token) {
    state.value.token = token;
    state.value.loginTime = new Date().toLocaleString();
  }

  function clean() {
    // 卸载动态路由
    state.value.routerList.forEach((fn) => fn && fn());
    localStorage.removeItem("store");
    Object.assign(state.value, initState());
  }

  function addMenu(router, type) {
    // 0. 让首页进入 menuList，侧边栏才能显示
    if (!state.value.menuList.find((i) => i.path === "/home")) {
      state.value.menuList.unshift({
        id: 0,
        title: "首页",
        path: "/home",
        slist: [],
      });
    }

    // 1) 刷新恢复
    if (type === "refresh") {
      console.log(type);
      const stored = JSON.parse(localStorage.getItem("store") || "null");
      if (stored) {
        // 恢复所有字段，但清空 routerList
        Object.assign(state.value, stored, { routerList: [] });
      } else {
        return;
      }
    }

    // 2) 先按角色过滤 menuList，再扁平化并补上父路径
    const isSuper = state.value.role === "超级管理员";

    // 先拿到原始菜单
    let menuList = state.value.menuList || [];

    // 普通用户：把 /admin 下的 /user 子菜单过滤掉
    if (!isSuper) {
      menuList = menuList.map((item) => {
        if (item.path === "/admin") {
          const subs = Array.isArray(item.slist) ? item.slist : [];
          return {
            ...item,
            slist: subs.filter((sub) => sub.path !== "/user"),
          };
        }
        return item;
      });
      // 回写到 state，侧边栏用的就是过滤后的菜单
      state.value.menuList = menuList;
    }

    // 再用“过滤后的菜单”去扁平化，给子菜单补父路径
    const flat = menuList.flatMap((item) => {
      const subs = Array.isArray(item.slist)
        ? item.slist
        : Array.isArray(item.children)
          ? item.children
          : null;

      if (subs && subs.length) {
        const parentPath = (item.path || "").replace(/\/$/, "");

        return subs.map((sub) => {
          const childRaw = sub.path || "";
          const childRel = childRaw.replace(/^\//, "");
          const fullPath =
            parentPath && childRel
              ? `${parentPath}/${childRel}`
              : childRaw || parentPath || "/";

          return {
            ...sub,
            path: fullPath, // /admin/user、/sport/plan
            url: childRel || sub.url || fullPath, // 仍然映射到 User.vue / Plan.vue
          };
        });
      }

      return [item];
    });

    // // 3) 确保首页一定存在
    // if (!flat.find((r) => r.path === "/home")) {
    //   flat.unshift({ path: "/home", url: "home", title: "首页" });
    // }

    // 4) 清除之前动态注册的路由（保留 main/login/404）
    router.getRoutes().forEach((r) => {
      if (!["main", "login", "404", "ai"].includes(r.name)) {
        router.removeRoute(r.name);
      }
    });

    // 5) 预加载所有视图组件映射
    //    key 形如 '/src/views/Home.vue', '/src/views/User.vue' 等
    const modules = import.meta.glob("/src/views/**/*.vue");

    // 6) 逐条注册路由，并把撤销函数存入 state.routerList
    state.value.routerList = flat
      .map((item) => {
        // path 必须有
        if (!item.path) {
          console.warn("[addMenu] 跳过：缺少 path", item);
          return;
        }

        // 生成 url 小写兜底
        const rawUrl = (item.url || item.path).replace(/^\//, "");
        // 转 PascalCase，对应 views 目录下的文件
        const pascal = rawUrl
          .split("/")
          .filter(Boolean)
          .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
          .join("/");

        // 在 modules 中查找对应 key
        const importKey = `/src/views/${pascal}.vue`;
        const componentLoader = modules[importKey];
        if (!componentLoader) {
          console.warn("[addMenu] 未找到组件：", importKey);
          return;
        }

        // 路由名：优先后端 name，否则用 rawUrl
        const name = item.name || rawUrl;

        // 调用 router.addRoute，并返回一个撤销函数
        return router.addRoute("main", {
          path: item.path,
          name,
          component: componentLoader,
          meta: { ...(item.meta || {}), keepAlive: true },
        });
      })
      .filter((fn) => typeof fn === "function"); // 过滤掉未成功注册的
    console.log(flat);
  }
  function setLanguage(lang) {
    state.value.language = lang;
    localStorage.setItem("language", lang);
  }

  function applyTheme(themeKey) {
    const theme = THEME_MAP[themeKey] || THEME_MAP.default;
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      // 1) 侧边栏背景
      root.style.setProperty("--app-aside-bg", theme.asideBg);
      // 2) element-plus 主色
      root.style.setProperty("--el-color-primary", theme.primary);
    }
  }

  function setTheme(themeKey) {
    state.value.theme = themeKey;
    localStorage.setItem("theme", themeKey);
    applyTheme(themeKey);
  }

  function setUserID(id) {
    state.value.userID = id;
  }

  return {
    state,
    selectMenu,
    updateTags,
    updateMenuList,
    setAuth,
    addMenu,
    clean,
    setRole,
    setLanguage,
    setTheme,
    setUserID,
  };
});
