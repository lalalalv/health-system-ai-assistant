// import request from "./request";

// export default {
//   /**
//    * AI 助手统一入口
//    * 默认走 Node MCP/AI 服务暴露出来的本地接口
//    */
//   chat(data) {
//     return request({
//       url: "/local/ai/chat",
//       method: "post",
//       data,
//     });
//   },

//   /**
//    * 命令式别名接口
//    * 如果你后端保留了 /api/local/ai/command，可以调用这个
//    */
//   command(data) {
//     return request({
//       url: "/local/ai/command",
//       method: "post",
//       data,
//     });
//   },
// };
import request from "./request";

export default {
  getLocalVitalSignsList({ userId, pageNum = 1, pageSize = 5 } = {}) {
    return request({
      url: "api/local/vitalSigns/list",
      method: "get",
      params: { userId, pageNum, pageSize },
    });
  },

  getLocalSleepLatest({ userId } = {}) {
    return request({
      url: "api/local/sleep/latest",
      method: "get",
      params: { userId },
    });
  },

  getLocalAlertList({ userId, pageNum = 1, pageSize = 20 } = {}) {
    return request({
      url: "api/local/alert/list",
      method: "get",
      params: { userId, pageNum, pageSize },
    });
  },

  getLocalScheduleList({ userId, pageNum = 1, pageSize = 20 } = {}) {
    return request({
      url: "api/local/schedule/list",
      method: "get",
      params: { userId, pageNum, pageSize },
    });
  },

  chatWithLocalAi(payload) {
    return request({
      url: "api/local/ai/chat",
      method: "post",
      data: payload,
    });
  },
};