import axios from "axios";
import { ElMessage } from "element-plus";
import config from "../config/index";

//从 localStorage 读取 store.token（避免在这里直接引 pinia 造成循环依赖）
function getTokenFromStorage() {
  try {
    const stored = JSON.parse(localStorage.getItem("store") || "null");
    return stored?.token || "";
  } catch {
    return "";
  }
}

const service = axios.create({
  baseURL: config.baseApi,
  headers: {
    'Content-Type': 'application/json'
  }
});
const NETWORK_ERROR = "NET WORK FAIL";
// 添加请求拦截器
service.interceptors.request.use(
  function (config) {
    // 1) 自动带上 Token（登录接口本身不需要带）
    const token = getTokenFromStorage();
    const url = config.url || "";

    // 如果你后端登录路径是 /api/auth/login，而你前端写的是 /auth/login（会拼 baseURL）
    // 这里用 includes 判断更稳妥
    const isLoginApi =
      url.includes("/auth/login") || url.includes("/api/auth/login");

    if (token && !isLoginApi) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

// 添加响应拦截器
service.interceptors.response.use(
  (res) => {
    const body = res.data || {};
    const code = body.code;
    const data = body.data;
    const message = body.message ?? body.msg; // 兼容后端 message / msg

    if (code === 200) {
      return data; // 保持现有用法：业务成功直接拿 data
    }

    ElMessage.error(message || NETWORK_ERROR);
    return Promise.reject(message || NETWORK_ERROR);
  },
  (error) => {
    ElMessage.error(error?.message || NETWORK_ERROR);
    return Promise.reject(error);
  }
);

function request(options) {
  options.method = options.method || "get";
  //关于get请求参数：优先使用 params，如果没有则用 data
  if (options.method.toLowerCase() === "get") {
    if (!options.params && options.data) {
      options.params = options.data;
    }
  }
  //对mock的开关做处理
  let isMock = config.mock;
  if (typeof options.mock !== "undefined") {
    isMock = options.mock;
  }
  
  // 检查是否是日程管理API（以/schedule/开头）
  const isScheduleApi = options.url && options.url.startsWith("/schedule/");
  // console.log(isScheduleApi)
  // console.log(options.url)
  // console.log(config.baseApi)
  //针对环境做处理
  if (config.env === "prod") {
    service.defaults.baseURL = isScheduleApi
      ? config.baseApi.replace("/api", "")
      : config.baseApi;
  } else {
    service.defaults.baseURL = isScheduleApi ? '' : (isMock ? config.mockApi : config.baseApi);
  }
  // console.log("最终请求地址：", service.defaults.baseURL + options.url);
  return service(options);
}
export default request;
