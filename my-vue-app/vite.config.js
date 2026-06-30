/* import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: [{ find: "@", replacement: "/src" }],
  },
  server: {
    proxy: {
      //  新增：日程管理接口 【最高优先级】，匹配所有 /schedule 开头的请求
      "/schedule": {
        target: "http://10.161.128.87:9000",
        changeOrigin: true, // 必须开启，伪造请求源，解决跨域
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.128.87:9000");
          });
        },
      },
      // 运动管理接口：去掉 /api 前缀
      "/api/exercise": {
        target: "http://10.161.128.87:9000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.128.87:9000");
          });
        },
      },
      // 体征信号：你的原有配置，不变
      "/api/vitalSigns": {
        target: "http://10.161.128.87:9000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.128.87:9000");
          });
        },
      },
      // 其它所有 /api 接口：你的原有配置，不变
      "/api": {
        target: "http://10.161.128.87:9000",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.128.87:9000");
          });
        },
      },
    },
  },
});
 */


import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  build: {
    target: 'esnext'   // 或 'chrome89'、'edge89'、'firefox89'、'safari15'
  },
  plugins: [vue()],
  resolve: {
    alias: [{ find: "@", replacement: "/src" }],
  },
  server: {
    proxy: {
      "/api/local": {
        target: "http://127.0.0.1:3001",
        changeOrigin: true,
      },

      //  新增：日程管理接口 【最高优先级】，匹配所有 /schedule 开头的请求
      "/schedule": {
        target: "http://10.161.178.43:9000",
        changeOrigin: true, // 必须开启，伪造请求源，解决跨域
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.178.43:9000");
          });
        },
      },
      // 运动管理接口：去掉 /api 前缀
      "/api/exercise": {
        target: "http://10.161.178.43:9000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.178.43:9000");
          });
        },
      },
      // 体征信号：你的原有配置，不变
      "/api/vitalSigns": {
        target: "http://10.161.178.43:9000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.178.43:9000");
          });
        },
      },

      // 其它所有 /api 接口：你的原有配置，不变
      "/api": {
        target: "http://10.161.178.43:9000",
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq) => {
            proxyReq.setHeader("Origin", "http://10.161.178.43:9000");
          });
        },
      },

    },
  },
});
