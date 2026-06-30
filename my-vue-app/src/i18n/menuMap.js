export const menuTitleMap = {
  "/home": "menu.home",

  "/admin": "menu.permission",
  "/admin/user": "menu.userList",
  "/admin/role": "menu.roleList",

  "/sport": "menu.sportManage",
  "/sport/plan": "menu.sportPlan",
  "/sport/calorie": "menu.calorie",
  "/announcement": "menu.announcement",
  "/announcement/list": "menu.list",
  "/schedule/manage": "menu.ScheduleManagement",
  "/warning": "menu.HealthAlert",
  "/warning/alertcenter": "menu.HealthAlertCenter",

  "/sleepManage": "menu.SleepManagement",
  "/sleepManage/sleep": "menu.SleepManagement",
};

// 小工具：根据 path + t() 求最终展示的标题
export function getMenuLabel(path, t, fallback = "") {
  const key = menuTitleMap[path];
  return key ? t("msg." + key) : fallback || path;
}
