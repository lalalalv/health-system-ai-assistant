// 颜色都写在一个常量里，后面会在 store 和 ThemeSelect 里共用
export const THEME_MAP = {
  default: {
    key: "default",
    name: "默认",
    asideBg: "rgb(42, 89, 137.5)", // 你现在的侧边栏颜色
    primary: "#409EFF", // element-plus 默认主色
  },
  green: {
    key: "green",
    name: "绿",
    asideBg: "#1f5132",
    primary: "#67C23A",
  },
  orange: {
    key: "orange",
    name: "橙",
    asideBg: "#7a3e13",
    primary: "#E6A23C",
  },
  purple: {
    key: "purple",
    name: "紫",
    asideBg: "#4b3c72",
    primary: "#909399",
  },
  dark: {
    key: "dark",
    name: "黑",
    asideBg: "#001529",
    primary: "#409EFF",
  },
};
