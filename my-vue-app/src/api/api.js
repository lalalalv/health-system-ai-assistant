import request from "./request";

export default {
  // ============ 用户管理 ============
  /** 获取用户列表 */
  getUserData({ pageNum = 1, pageSize = 100, query = "" } = {}) {
    return request({
      url: "/user/get/list",
      method: "get",
      data: { pageNum, pageSize, query },
    });
  },
  /** 删除用户 */
  deleteUser({ id }) {
    return request({
      url: `/user/delete/${id}`,
      method: "delete",
    });
  },
  /** 新增用户 */
  addUser(params) {
    return request({
      url: "/user/add",
      method: "post",
      data: params,
    });
  },
  /** 编辑用户 */
  editUser(params) {
    return request({
      url: "/user/update",
      method: "put",
      data: params,
    });
  },
  /** 更新用户状态 */
  updateUserState({ id, state }) {
    return request({
      url: `/user/update/${id}/state`,
      method: "put",
      data: { state },
    });
  },
  /** 获取菜单 */
  getMenu() {
    return request({
      url: "/menu/get",
      method: "get",
    });
  },
  /** 登录 */
  login(params) {
    return request({
      url: "/auth/login",
      method: "post",
      data: params,
    });
  },
  /**
   * 注册
   * POST /api/auth/register
   */
  register(params) {
    return request({
      url: "/auth/register",
      method: "post",
      data: params,
    });
  },

  /**
   * 检查用户名是否可用
   * GET /api/auth/check-username
   */
  checkUsername(username) {
    return request({
      // 使用 ?username=${username} 手动拼接
      url: `/auth/check-username?username=${username}`,
      method: "get",
    });
  },

  /**
   * 检查邮箱是否可用
   * GET /api/auth/check-email
   */
  checkEmail(email) {
    return request({
      // 使用 ?email=${email} 手动拼接
      url: `/auth/check-email?email=${email}`,
      method: "get",
    });
  },

  // ============ 体征信号管理 ============
  getVitalSignsList({ pageNum = 1, pageSize = 100, query = "", userId } = {}) {
    return request({
      url: "/vitalSigns/list",
      method: "get",
      data: { pageNum, pageSize, query, userId },
    });
  },
  addVitalSigns(params) {
    return request({
      url: "/vitalSigns/add",
      method: "post",
      data: params,
    });
  },
  deleteVitalSigns({ id } = {}) {
    return request({
      url: "/vitalSigns/delete",
      method: "delete",
      params: { id },
    });
  },
  getVitalSigns({ id } = {}) {
    return request({
      url: "/vitalSigns/get",
      method: "get",
      params: { id },
    });
  },
  updateVitalSigns(params) {
    return request({
      url: "/vitalSigns/update",
      method: "put",
      data: params,
    });
  },

  // ============ 社区公告管理 ============
  getAnnouncementList({
    query = "",
    type = "",
    status = "",
    startDate = "",
    endDate = "",
    pageNum = 1,
    pageSize = 10,
  } = {}) {
    return request({
      url: "/announcement/list",
      method: "get",
      data: { query, type, status, startDate, endDate, pageNum, pageSize },
    });
  },
  getAnnouncementDetail({ id }) {
    return request({
      url: `/announcement/${id}`,
      method: "get",
    });
  },
  addAnnouncement(params) {
    return request({
      url: "/announcement/add",
      method: "post",
      data: params,
    });
  },
  updateAnnouncement(payload) {
    return request({
      url: "/announcement/update",
      method: "put",
      data: payload,
    });
  },
  deleteAnnouncement({ id }) {
    return request({
      url: `/announcement/delete/${id}`,
      method: "delete",
    });
  },
  updateAnnouncementStatus({ id, status }) {
    return request({
      url: `/announcement/update/${id}/status`,
      method: "put",
      params: { status },
    });
  },
  updateAnnouncementTop({ id, isTop }) {
    return request({
      url: `/announcement/update/${id}/top`,
      method: "put",
      params: { isTop },
    });
  },
  getTopAnnouncements() {
    return request({
      url: "/announcement/top",
      method: "get",
    });
  },
  getLatestAnnouncements({ limit = 5 } = {}) {
    return request({
      url: "/announcement/latest",
      method: "get",
      data: { limit },
    });
  },

  // ============ 日程管理 ============

  /**
   * 获取日程列表（分页+多条件筛选）
   * GET /schedule/list
   */
  getScheduleList(queryParams = {}) {
    console.log("getScheduleList 调用时的参数：", queryParams);

    // 1. 过滤掉值为空/undefined的参数（避免拼接无效参数）
    const validParams = Object.entries(queryParams).filter(
      ([_, value]) => value !== undefined && value !== null && value !== ""
    );

    // 2. 把参数转为 "key=value" 的格式
    const paramStr = validParams
      .map(
        ([key, value]) =>
          `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
      )
      .join("&");

    // 3. 拼接完整URL（如果有参数则加?，无参数则直接用原URL）
    const url = paramStr ? `/schedule/list?${paramStr}` : "/schedule/list";

    return request({
      url: url,
      method: "get",
    });
  },

  /**
   * 添加日程
   * POST /schedule/add
   */
  addSchedule(data) {
    return request({
      url: "/schedule/add",
      method: "post",
      data: data,
    });
  },

  /**
   * 根据ID查询日程详情
   * GET /schedule/{id}
   */
  getScheduleDetail({ id }) {
    return request({
      url: `/schedule/${id}`,
      method: "get",
    });
  },

  /**
   * 更新日程
   * PUT /schedule/update
   */
  updateSchedule(data) {
    return request({
      url: "/schedule/update",
      method: "put",
      data: data,
    });
  },

  /**
   * 删除日程
   * DELETE /schedule/delete/{id}
   */
  deleteSchedule({ id }) {
    return request({
      url: `/schedule/delete/${id}`,
      method: "delete",
    });
  },

  /**
   * 批量删除日程
   * DELETE /schedule/delete/batch
   */
  batchDeleteSchedule(ids) {
    return request({
      url: "/schedule/delete/batch",
      method: "delete",
      data: { ids },
    });
  },

  /**
   * 获取今日待办数量
   * GET /schedule/today/count
   */
  getTodayScheduleCount({ userId }) {
    return request({
      // 直接拼接，确保 userId 一定在 URL 上
      url: `/schedule/today/count?userId=${userId}`,
      method: "get",
    });
  },
  // ============ 健康预警中心 (新增) ============

  /**
   * 获取预警列表（分页）
   * GET /api/alert/list
   */
  getAlertList({
    userId,
    severity,
    handled,
    isRead,
    pageNum = 1,
    pageSize = 10,
  } = {}) {
    const queryParams = {
      userId,
      severity,
      handled,
      isRead,
      pageNum,
      pageSize,
    };
    const validParams = {};
    Object.keys(queryParams).forEach((key) => {
      const value = queryParams[key];
      if (value !== undefined && value !== "" && value !== null) {
        validParams[key] = value;
      }
    });
    const queryString = new URLSearchParams(validParams).toString();
    const fullUrl = `/alert/list${queryString ? "?" + queryString : ""}`;

    return request({
      url: fullUrl,
      method: "get",
    });
  },

  /**
   * 根据ID获取预警详情
   * GET /api/alert/detail/{id}
   */
  getAlertDetail({ id }) {
    return request({
      url: `/alert/detail/${id}`,
      method: "get",
    });
  },

  /**
   * 获取未读预警数量
   * GET /api/alert/unread/count
   */
  getUnreadAlertCount({ userId } = {}) {
    return request({
      url: "/alert/unread/count",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 标记预警为已读
   * PUT /api/alert/read/{id}
   */
  markAlertRead({ id }) {
    return request({
      url: `/alert/read/${id}`,
      method: "put",
    });
  },

  /**
   * 标记预警为已处理
   * PUT /api/alert/handle/{id}
   */
  markAlertHandled({ id }) {
    return request({
      url: `/alert/handle/${id}`,
      method: "put",
    });
  },

  /**
   * 删除单条预警记录
   * DELETE /api/alert/delete/{id}
   */
  deleteAlert({ id }) {
    return request({
      url: `/alert/delete/${id}`,
      method: "delete",
    });
  },

  /**
   * 批量删除预警记录
   * DELETE /api/alert/delete/batch
   */
  batchDeleteAlerts({ ids }) {
    return request({
      url: "/alert/delete/batch",
      method: "delete",
      data: { ids }, // 注意：delete请求传body数据通常需要放在data属性中
    });
  },

  // ============ 睡眠管理 ============

  /**
   * 添加或更新睡眠记录
   * POST /api/sleep/record/save
   */
  saveSleepRecord(data) {
    return request({
      url: "/sleep/record/save",
      method: "post",
      data: data,
    });
  },

  /**
   * 获取睡眠记录列表（分页）
   * POST /api/sleep/record/list
   */
  getSleepRecordList(data) {
    return request({
      url: "/sleep/record/list",
      method: "post",
      data: data,
    });
  },

  /**
   * 根据ID获取睡眠记录
   * GET /api/sleep/record/{id}
   */
  getSleepRecordById({ id }) {
    return request({
      url: `/sleep/record/${id}`,
      method: "get",
    });
  },

  /**
   * 删除睡眠记录
   * DELETE /api/sleep/record/delete/{id}
   */
  deleteSleepRecord({ id }) {
    return request({
      url: `/sleep/record/delete/${id}`,
      method: "delete",
    });
  },

  /**
   * 获取睡眠统计
   * GET /api/sleep/statistics
   */
  getSleepStatistics({ userId, period = "week", date } = {}) {
    const params = { userId, period };
    if (date) params.date = date;
    return request({
      url: "/sleep/statistics",
      method: "get",
      params: params,
    });
  },

  /**
   * 获取睡眠趋势数据
   * POST /api/sleep/trend
   */
  getSleepTrend(data) {
    return request({
      url: "/sleep/trend",
      method: "post",
      data: data,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  },

  /**
   * 获取睡眠建议
   * GET /api/sleep/advice
   */
  getSleepAdvice({ userId }) {
    return request({
      url: "/sleep/advice",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 获取最新睡眠记录
   * GET /api/sleep/latest
   */
  getLatestSleepRecord({ userId }) {
    return request({
      url: "/sleep/latest",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 根据日期获取睡眠记录
   * GET /api/sleep/record/date
   */
  getSleepRecordByDate({ userId, date }) {
    return request({
      url: "/sleep/record/date",
      method: "get",
      params: { userId, date },
    });
  },

  // ============ 睡眠目标管理 ============

  /**
   * 获取睡眠目标
   * GET /api/sleep/goal/get
   */
  getSleepGoal({ userId }) {
    return request({
      url: "/sleep/goal/get",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 获取睡眠目标或默认模板
   * GET /api/sleep/goal/getOrTemplate
   */
  getSleepGoalOrTemplate({ userId }) {
    return request({
      url: "/sleep/goal/getOrTemplate",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 保存睡眠目标
   * POST /api/sleep/goal/save
   */
  saveSleepGoal(data) {
    return request({
      url: "/sleep/goal/save",
      method: "post",
      data: data,
    });
  },

  /**
   * 获取目标达成情况
   * GET /api/sleep/goal/achievement
   */
  getSleepGoalAchievement({ userId }) {
    return request({
      url: "/sleep/goal/achievement",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 删除睡眠目标
   * DELETE /api/sleep/goal/delete
   */
  deleteSleepGoal({ userId }) {
    return request({
      url: "/sleep/goal/delete",
      method: "delete",
      params: { userId },
    });
  },

  /**
   * 重置睡眠目标
   * POST /api/sleep/goal/reset
   */
  resetSleepGoal({ userId }) {
    return request({
      url: "/sleep/goal/reset",
      method: "post",
      params: { userId },
    });
  },

  /**
   * 检查目标是否存在
   * GET /api/sleep/goal/exists
   */
  checkSleepGoalExists({ userId }) {
    return request({
      url: "/sleep/goal/exists",
      method: "get",
      params: { userId },
    });
  },

  /**
   * 创建默认睡眠目标
   * POST /api/sleep/goal/createDefault
   */
  createDefaultSleepGoal({ userId }) {
    return request({
      url: "/sleep/goal/createDefault",
      method: "post",
      params: { userId },
    });
  },

  /**
   * 检查用户是否存在
   * GET /api/sleep/goal/checkUser
   */
  checkSleepGoalUser({ userId }) {
    return request({
      url: "/sleep/goal/checkUser",
      method: "get",
      params: { userId },
    });
  },

  // ============ 运动管理 ============

  /**
   * 获取运动记录列表（分页）
   * GET /api/exercise/list
   */
  getExerciseList(params = {}) {
    const { userId, query, startTime, endTime, pageNum = 1, pageSize = 10 } = params;
    return request({
      url: "/exercise/list",
      method: "get",
      params: { userId, query, startTime, endTime, pageNum, pageSize },
    });
  },

  /**
   * 添加运动记录
   * POST /api/exercise/add
   */
  addExercise(data) {
    return request({
      url: "/exercise/add",
      method: "post",
      data: data,
    });
  },

  /**
   * 根据ID获取运动记录详情
   * GET /api/exercise/{id}
   */
  getExerciseById(id) {
    return request({
      url: `/exercise/${id}`,
      method: "get",
    });
  },

  /**
   * 更新运动记录
   * PUT /api/exercise/update
   */
  updateExercise(data) {
    return request({
      url: "/exercise/update",
      method: "put",
      data: data,
    });
  },

  /**
   * 删除运动记录
   * DELETE /api/exercise/delete/{id}
   */
  deleteExercise(id) {
    return request({
      url: `/exercise/delete/${id}`,
      method: "delete",
    });
  },

  /**
   * 批量删除运动记录
   * DELETE /api/exercise/delete/batch
   */
  batchDeleteExercise(ids) {
    return request({
      url: "/exercise/delete/batch",
      method: "delete",
      data: { ids },
    });
  },

  /**
   * 获取用户运动汇总信息
   * GET /api/exercise/summary
   */
  getExerciseSummary({ userId, startTime, endTime } = {}) {
    return request({
      url: "/exercise/summary",
      method: "get",
      params: { userId, startTime, endTime },
    });
  },
};
