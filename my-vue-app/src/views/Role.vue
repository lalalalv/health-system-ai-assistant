<template>
  <div class="role-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item to="/">
        {{ $t("msg.navBar.home") }}</el-breadcrumb-item
      >
      <el-breadcrumb-item>
        {{ $t("msg.profile.breadcrumb") }}</el-breadcrumb-item
      >
    </el-breadcrumb>

    <el-card class="box-card" shadow="hover">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <!-- 只读 ID -->
        <el-form-item :label="$t('msg.profile.form.id')">
          <el-input v-model="form.id" disabled />
        </el-form-item>

        <!-- 可修改用户名 -->
        <el-form-item :label="$t('msg.profile.form.username')" prop="username">
          <el-input v-model="form.username" autocomplete="off" />
        </el-form-item>

        <!-- 可修改邮箱 -->
        <el-form-item :label="$t('msg.profile.form.email')" prop="email">
          <el-input v-model="form.email" autocomplete="off" />
        </el-form-item>

        <!-- 密码，非必填 -->
        <el-form-item
          :label="$t('msg.profile.form.password')"
          prop="password"
          class="password"
        >
          <el-input
            v-model="form.password"
            :type="passwordVisible.profile ? 'text' : 'password'"
            :placeholder="$t('msg.profile.form.passwordPlaceholder')"
            autocomplete="new-password"
            class="input-field"
          />
          <pass-word-view
            class="password-view"
            :switchIndex="passwordVisible.profile"
            @click="() => eyesAction('profile')"
          />
        </el-form-item>

        <!-- 只读 角色 -->
        <el-form-item :label="$t('msg.profile.form.role')">
          <el-input v-model="form.role" disabled />
        </el-form-item>

        <!-- 只读 状态 -->
        <el-form-item :label="$t('msg.profile.form.state')">
          <el-switch v-model="form.state" disabled />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="onSave">
            {{ $t("msg.profile.form.saveBtn") }}</el-button
          >
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import { useAllDataStore } from "@/stores";
import api from "@/api/api";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import PassWordView from "../components/PassWordView/PassWordView.vue";

const { t } = useI18n();
const store = useAllDataStore();
const router = useRouter();
const formRef = ref(null);

// 控制本页密码显示的状态
const passwordVisible = reactive({
  profile: false, // 个人资料页的密码
});

// 通用眼睛点击方法
function eyesAction(which) {
  passwordVisible[which] = !passwordVisible[which];
}

// 校验规则：用户名／邮箱／密码
const rules = computed(() => ({
  username: [
    {
      required: true,
      message: t("msg.profile.validate.usernameRequired"),
      trigger: "blur",
    },
  ],
  email: [
    {
      required: true,
      message: t("msg.profile.validate.emailRequired"),
      trigger: "blur",
    },
    {
      type: "email",
      message: t("msg.profile.validate.emailInvalid"),
      trigger: "blur",
    },
  ],
  password: [], // 非必填
}));

const form = reactive({
  id: "",
  username: "",
  email: "",
  password: "",
  role: "",
  state: false,
});

onMounted(async () => {
  try {
    const username = store.state.userName;
    // 拉取足够多的用户记录，不带 query
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 100,
      query: "",
    });
    // 找到用户名**完全匹配**的那一条
    const me = res.list.find((u) => u.username === username);
    if (!me) {
      ElMessage.error(t("msg.profile.message.notFound"));
      return router.push("/");
    }
    form.id = me.id;
    form.username = me.username;
    form.email = me.email;
    form.password = me.password; // 原密码
    form.role = me.role;
    form.state = me.state;
  } catch (err) {
    console.error(err);
    ElMessage.error(t("msg.profile.message.loadFail"));
  }
});

const onSave = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    try {
      await api.editUser({
        id: form.id,
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
        state: form.state,
      });
      ElMessage.success(t("msg.profile.message.saveSuccess"));
    } catch (err) {
      console.error(err);
      ElMessage.error(t("msg.profile.message.saveFail"));
    }
  });
};
</script>

<style scoped lang="less">
.role-page {
  padding: 20px;

  .box-card {
    margin-top: 20px;
  }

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
      margin-left: 8px;
    }
  }
  :deep(.el-input__wrapper) {
    height: 40px;
  }
  :deep(.el-input__inner) {
    height: 40px;
  }
}
</style>
