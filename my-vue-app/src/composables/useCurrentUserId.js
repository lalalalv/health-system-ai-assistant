import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useAllDataStore } from "@/stores";
import api from "@/api/api";

/**
 * 获取当前用户信息（通过 username -> list.find）
 * 返回：userId、me（整条用户记录）、以及一个 fetchMe 方法
 */
export function useCurrentUserId() {
  const store = useAllDataStore();

  const userId = ref("");
  const me = ref(null);

  const fetchMe = async ({ pageSize = 100, onNotFound } = {}) => {
    const username = store.state.userName;
    if (!username) {
      ElMessage.error("未获取到当前用户名(store.state.userName 为空)");
      onNotFound?.();
      return null;
    }

    const res = await api.getUserData({
      pageNum: 1,
      pageSize,
      query: username, // 将用户名作为查询参数
    });

    // 假设返回的列表中的第一个就是当前用户
    const found = res?.list?.[0];
    if (!found) {
      ElMessage.error("未找到当前用户记录");
      onNotFound?.();
      return null;
    }

    me.value = found;
    userId.value = found.id;
    return found;
  };
  console.log(store.state.userName + "---store");
  console.log(store.state.userID);
  return { userId, me, fetchMe };
}