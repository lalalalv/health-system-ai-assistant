<template>
  <div class="user-container">
    <!-- 顶部操作栏 -->
    <div class="operation-bar">
      <el-button type="primary" icon="Plus" @click="openDialog('add')">
        {{ $t("msg.user.toolbar.addUser") }}
      </el-button>

      <el-form inline class="search-form">
        <el-form-item>
          <el-input
            v-model="formInline.keyword"
            :placeholder="$t('msg.user.toolbar.searchPlaceholder')"
            clearable
            @keyup.enter="onSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">
            {{ $t("msg.user.toolbar.searchBtn") }}
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="main-container"></div>
    <!-- 用户表格 -->
    <el-table
      :data="tableData"
      v-loading="loading"
      stripe
      style="width: 100%; flex: 1; overflow: auto"
    >
      <el-table-column
        prop="username"
        :label="$t('msg.user.table.columns.username')"
        min-width="180"
      />
      <el-table-column
        prop="email"
        :label="$t('msg.user.table.columns.email')"
        min-width="260"
      />
      <el-table-column
        prop="role"
        :label="$t('msg.user.table.columns.role')"
        min-width="160"
      />
      <el-table-column
        :label="$t('msg.user.table.columns.actions')"
        fixed="right"
        width="200"
        align="center"
      >
        <template #default="{ row }">
          <el-button
            type="primary"
            size="small"
            icon="Edit"
            @click="openDialog('edit', row)"
          >
            {{ $t("msg.user.table.actions.edit") }}</el-button
          >
          <el-button
            type="danger"
            size="small"
            icon="Delete"
            @click="onDelete(row)"
          >
            {{ $t("msg.user.table.actions.delete") }}</el-button
          >
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination
        background
        v-model:current-page="pagination.pageNum"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="prev, pager, next, sizes, jumper, ->, total"
        @update:current-page="onPageChange"
        @update:page-size="onPageChange"
      />
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      :title="
        action === 'add'
          ? $t('msg.user.dialog.addTitle')
          : $t('msg.user.dialog.editTitle')
      "
      v-model="dialogVisible"
      width="500px"
      @close="closeDialog"
      top="5vh"
    >
      <el-form
        ref="userForm"
        :model="formUser"
        :rules="rules"
        label-width="100px"
      >
        <!--用户ID-->
        <el-form-item
          :label="$t('msg.user.dialog.id')"
          v-if="action === 'edit'"
        >
          <el-input v-model="formUser.id" disabled />
        </el-form-item>
        <!-- 用户名 -->
        <el-form-item :label="$t('msg.user.dialog.username')" prop="username">
          <el-input
            v-model="formUser.username"
            :placeholder="$t('msg.user.dialog.usernameLong')"
          />
        </el-form-item>

        <!-- 密码：新增必填，编辑可选 -->
        <el-form-item
          :label="$t('msg.user.dialog.password')"
          prop="password"
          :rules="passwordRules"
          class="password"
        >
          <el-input
            v-model="formUser.password"
            :type="passwordVisible.user ? 'text' : 'password'"
            :placeholder="$t('msg.user.dialog.passwordLong')"
            autocomplete="new-password"
            class="input-field"
          />
          <pass-word-view
            class="password-view"
            :switchIndex="passwordVisible.user"
            @click="() => eyesAction('user')"
          />
        </el-form-item>

        <!-- 邮箱 -->
        <el-form-item :label="$t('msg.user.dialog.email')" prop="email">
          <el-input
            v-model="formUser.email"
            :placeholder="$t('msg.user.dialog.email')"
          />
        </el-form-item>

        <!-- 角色 -->
        <el-form-item :label="$t('msg.user.dialog.role')" prop="role">
          <template v-if="action === 'add'">
            <span>{{ $t("msg.user.dialog.roleNormal") }}</span>
          </template>
          <template v-else>
            <el-select
              v-model="formUser.role"
              :placeholder="$t('msg.user.dialog.rolePlaceholder')"
            >
              <el-option
                :label="$t('msg.user.dialog.roleAdmin')"
                value="超级管理员"
              />
              <el-option
                :label="$t('msg.user.dialog.roleNormal')"
                value="普通用户"
              />
            </el-select>
          </template>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="closeDialog">
          {{ $t("msg.user.dialog.cancel") }}</el-button
        >
        <el-button type="primary" @click="onSubmit">
          {{ $t("msg.user.dialog.save") }}</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
  onMounted,
  nextTick,
  getCurrentInstance,
} from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import api from "@/api/api";
import { Search, Plus, Edit, Delete } from "@element-plus/icons-vue";
import { useI18n } from "vue-i18n";
import PassWordView from "../components/PassWordView/PassWordView.vue";

const { t } = useI18n();
const { proxy } = getCurrentInstance();

const passwordVisible = reactive({
  user: false, // 这个页面现在只有一个：用户弹窗密码
});

// 通用“眼睛”点击方法
function eyesAction(which) {
  passwordVisible[which] = !passwordVisible[which];
}

// 搜索关键字
const formInline = reactive({ keyword: "" });

// 表格数据 & 加载状态
const tableData = ref([]);
const loading = ref(false);

// 分页信息
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
});

// 弹窗可见性 & 操作模式（add / edit）
const dialogVisible = ref(false);
const action = ref("add");

// 表单模型
const formUser = reactive({
  id: null,
  username: "",
  password: "",
  email: "",
  role: "普通用户",
});

// 记录编辑前的用户名，用于跳过未改动时校验
const originalUsername = ref("");

// 校验规则：用户名异步唯一 + 邮箱格式 + 密码动态必填
const rules = computed(() => ({
  username: [
    {
      required: true,
      message: t("msg.user.validate.usernameRequired"),
      trigger: "blur",
    },
    {
      validator: async (_, value) => {
        if (!value) return Promise.resolve();
        // 编辑时用户名未改动则跳过
        if (action.value === "edit" && value === originalUsername.value) {
          return Promise.resolve();
        }
        // 调接口查询重名
        const res = await api.getUserData({
          pageNum: 1,
          pageSize: 1,
          query: value,
        });
        if (res.list.some((u) => u.username === value)) {
          return Promise.reject(
            new Error(t("msg.user.validate.usernameExists"))
          );
        }
        return Promise.resolve();
      },
      trigger: "blur",
    },
  ],
  email: [
    {
      required: true,
      message: t("msg.user.validate.emailRequired"),
      trigger: "blur",
    },
    {
      type: "email",
      message: t("msg.user.validate.emailInvalid"),
      trigger: "blur",
    },
  ],
  role: [
    {
      required: true,
      message: t("msg.user.validate.roleRequired"),
      trigger: "change",
    },
  ],
  password:
    action.value === "add"
      ? [
          {
            required: true,
            message: t("msg.user.validate.passwordRequired"),
            trigger: "blur",
          },
        ]
      : [],
}));
const passwordRules = computed(() => rules.value.password);

// 加载列表
async function loadTable() {
  loading.value = true;
  try {
    const res = await api.getUserData({
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
      query: formInline.keyword,
    });
    tableData.value = res.list;
    pagination.total = res.total;
  } finally {
    loading.value = false;
  }
}

// 查询
function onSearch() {
  pagination.pageNum = 1;
  loadTable();
}

// 翻页 / 改页大小
function onPageChange() {
  loadTable();
}

// 删除用户
async function onDelete(row) {
  await ElMessageBox.confirm(t("msg.user.message.deleteConfirm"));
  await api.deleteUser({ id: row.id });
  ElMessage.success(t("msg.user.message.deleteSuccess"));
  if (tableData.value.length === 1 && pagination.pageNum > 1) {
    pagination.pageNum--;
  }
  loadTable();
}

// 打开弹窗
function openDialog(mode, row = null) {
  action.value = mode;
  if (mode === "edit" && row) {
    nextTick(() => {
      originalUsername.value = row.username;
      Object.assign(formUser, {
        id: row.id,
        username: row.username,
        password: row.password,
        email: row.email,
        role: row.role,
      });
      proxy.$refs.userForm.clearValidate("password");
    });
  } else {
    originalUsername.value = "";
    Object.assign(formUser, {
      id: null,
      username: "",
      password: "",
      email: "",
      role: "普通用户",
    });
  }
  dialogVisible.value = true;
}

// 关闭弹窗
function closeDialog() {
  proxy.$refs.userForm.resetFields();
  dialogVisible.value = false;
}

// 提交表单
async function onSubmit() {
  proxy.$refs.userForm.validate(async (valid) => {
    if (!valid) return ElMessage.error(t("msg.user.validate.formInvalid"));
    const payload = { ...formUser };
    if (action.value === "add") {
      await api.addUser(payload);
      ElMessage.success(t("msg.user.message.addSuccess"));
    } else {
      await api.editUser(payload);
      ElMessage.success(t("msg.user.message.editSuccess"));
    }
    closeDialog();
    loadTable();
  });
}

onMounted(loadTable);
</script>

<style scoped lang="less">
.user-container {
  padding: 16px;
  background: #fff;
  display: flex;
  flex-direction: column;
  height: 100%;

  :deep(.el-form-item.password) {
    .el-form-item__content {
      display: flex;
      align-items: center;
    }

    .input-field {
      flex: 1;
      width: auto;
    }

    .password-view {
      margin-left: 8px; // 眼睛和输入框之间的间距
    }
  }

  .operation-bar {
    display: flex;
    justify-content: space-between;
    margin-bottom: 16px;
  }

  .search-form {
    display: flex;
    align-items: center;

    :deep(.el-input) {
      width: 240px;
      margin-right: 10px;
    }
  }

  .el-table {
    flex: 1;
    overflow: auto;
  }

  .pagination-container {
    padding: 12px 0;
    text-align: right;
  }

  :deep(.el-input__wrapper),
  :deep(.el-input__inner) {
    height: 40px;
  }
}
</style>
