<template>
  <div class="login-page">
    <div class="overlay"></div>
    <el-card class="login-card" shadow="hover">
      <div class="lang-select">
        <LangSwitch effect="light" />
        <el-dropdown>
          <div>
            <el-tooltip content="AI" effect="light" placement="bottom">
              <span class="lang-trigger" @click="processAI()">
                <img
                  class="img-icon"
                  src="../assets/svg/ChatBubbleLeftRight.svg"
                />
              </span>
            </el-tooltip>
          </div>
        </el-dropdown>
      </div>
      <!-- 标题国际化 -->
      <h2 class="title">
        {{ isRegister ? $t("msg.login.registerTitle") : $t("msg.login.title") }}
      </h2>

      <!-- 登录表单 -->
      <el-form
        v-if="!isRegister"
        ref="loginFormRef"
        :model="loginForm"
        :rules="loginRules"
        label-width="0"
        class="form-container"
      >
        <el-form-item prop="username">
          <el-input
            v-model="loginForm.username"
            :placeholder="$t('msg.login.usernamePlaceholder')"
          />
        </el-form-item>
        <el-form-item prop="password" class="password">
          <el-input
            v-model="loginForm.password"
            :type="passwordVisible.login ? 'text' : 'password'"
            :placeholder="$t('msg.login.passwordPlaceholder')"
            class="input-field"
            @keyup.enter="handleLogin"
          />
          <pass-word-view
            class="password-view"
            :switchIndex="passwordVisible.login"
            @click="() => eyesAction('login')"
          ></pass-word-view>
        </el-form-item>
        <el-form-item class="button-row">
          <el-button
            type="primary"
            class="btn-full"
            @click="handleLogin"
            :loading="loading"
          >
            {{ $t("msg.login.loginBtn") }}
          </el-button>
          <span class="link-text" @click="switchToRegister">
            {{ $t("msg.login.toRegister") }}
          </span>
        </el-form-item>
      </el-form>

      <!-- 注册表单 -->
      <el-form
        v-else
        ref="registerFormRef"
        :model="registerForm"
        :rules="registerRules"
        label-width="0"
        class="form-container"
      >
        <!-- 用户名 -->
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            :placeholder="$t('msg.login.usernamePlaceholder')"
            class="input-field"
          />
        </el-form-item>

        <!-- 邮箱 -->
        <el-form-item prop="email">
          <el-input
            v-model="registerForm.email"
            :placeholder="$t('msg.login.emailPlaceholder')"
            class="input-field"
          />
        </el-form-item>

        <!-- 密码 -->
        <el-form-item prop="password" class="password">
          <el-input
            v-model="registerForm.password"
            :type="passwordVisible.register ? 'text' : 'password'"
            :placeholder="
              $t('msg.login.passwordPlaceholder') +
              ' ' +
              $t('msg.login.passwordLong')
            "
            class="input-field"
          />
          <pass-word-view
            class="password-view"
            :switchIndex="passwordVisible.register"
            @click="() => eyesAction('register')"
          />
        </el-form-item>

        <!-- 确认密码 -->
        <el-form-item prop="confirmPassword" class="password">
          <el-input
            v-model="registerForm.confirmPassword"
            :type="passwordVisible.confirm ? 'text' : 'password'"
            :placeholder="$t('msg.login.confirmPasswordPlaceholder')"
            class="input-field"
          />
          <pass-word-view
            class="password-view"
            :switchIndex="passwordVisible.confirm"
            @click="() => eyesAction('confirm')"
          />
        </el-form-item>

        <el-form-item class="button-row">
          <el-button
            type="primary"
            class="btn-full"
            @click="handleRegister"
            :loading="loading"
          >
            {{ $t("msg.login.registerBtn") }}
          </el-button>
          <span class="link-text" @click="switchToLogin">
            {{ $t("msg.login.toLogin") }}
          </span>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>
<script setup>
import { ref, watch, reactive } from "vue";
import { useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { ElMessage } from "element-plus";
import api from "@/api/api";
import { useAllDataStore } from "@/stores";
import LangSwitch from "@/components/LangSwitch/index.vue";
import PassWordView from "../components/PassWordView/PassWordView.vue";

const router = useRouter();
const store = useAllDataStore();
const { t, locale } = useI18n();

const props = defineProps({
  effect: { type: String, default: "dark" },
});

const isRegister = ref(false);
const loading = ref(false);

const loginFormRef = ref(null);
const registerFormRef = ref(null);

const loginForm = ref({ username: "", password: "" });
const registerForm = ref({
  username: "",
  password: "",
  confirmPassword: "",
  email: "",
});

const switchToRegister = () => {
  isRegister.value = true;
  if (loginFormRef.value) loginFormRef.value.clearValidate();
};
const switchToLogin = () => {
  isRegister.value = false;
  if (registerFormRef.value) registerFormRef.value.clearValidate();
};

const passwordVisible = reactive({
  login: false,
  register: false,
  confirm: false,
});

function eyesAction(which) {
  passwordVisible[which] = !passwordVisible[which];
}

const loginRules = {
  username: [
    { required: true, message: "Please enter username", trigger: "blur" },
  ],
  password: [
    { required: true, message: "Please enter password", trigger: "blur" },
  ],
};

// === 创建校验规则（仅包含本地格式校验，移除API校验） ===
function createRegisterRules() {
  const validatePass2 = (rule, value, callback) => {
    if (value === "") {
      callback(new Error(t("msg.login.passwordRequired")));
    } else if (value !== registerForm.value.password) {
      callback(new Error(t("msg.login.passwordMismatch")));
    } else {
      callback();
    }
  };

  return {
    username: [
      {
        required: true,
        message: t("msg.login.usernameRequired"),
        trigger: "blur",
      },
      {
        pattern: /^[a-zA-Z0-9_]{3,20}$/,
        message: t("msg.login.usernameFormat"),
        trigger: "blur",
      },
    ],
    email: [
      {
        required: true,
        message: t("msg.login.emailRequired"),
        trigger: "blur",
      },
      {
        type: "email",
        message: t("msg.login.emailInvalid"),
        trigger: ["blur", "change"],
      },
    ],
    password: [
      {
        required: true,
        message: t("msg.login.passwordRequired"),
        trigger: "blur",
      },
      {
        min: 6,
        max: 20,
        message: "Password length must be 6-20 characters",
        trigger: "blur",
      },
    ],
    confirmPassword: [
      {
        required: true,
        validator: validatePass2,
        trigger: "blur",
      },
    ],
  };
}

const registerRules = ref(createRegisterRules());

watch(
  () => locale.value,
  () => {
    registerRules.value = createRegisterRules();
  },
);

// === 注册点击逻辑 ===
const handleRegister = async () => {
  if (!registerFormRef.value) return;

  // 1. 先进行本地表单格式校验
  await registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const { username, email, password, confirmPassword } =
          registerForm.value;
        console.log(username);

        // 2. 只有格式正确后，才调用后端检查接口
        // 检查用户名
        const userCheckRes = await api.checkUsername(username);
        console.log(userCheckRes);
        if (userCheckRes.data === false) {
          // 接口返回false表示不可用(已存在)
          ElMessage.error(t("msg.login.usernameExists"));
          loading.value = false;
          return;
        }

        // 检查邮箱
        const emailCheckRes = await api.checkEmail(email);
        if (emailCheckRes.data === false) {
          ElMessage.error(t("msg.login.emailExists"));
          loading.value = false;
          return;
        }

        // 3. 检查通过，调用注册接口
        const res = await api.register({
          username,
          password,
          confirmPassword,
          email,
        });
        console.log(res);
        // ========== ↓↓↓ 仅修改这里 共3行 其余完全不变 ↓↓↓ ==========
        ElMessage.success(t("msg.login.registerSuccess"));
        // 注册返回格式和登录一致，直接传res.data和用户名，复用登录的存储+跳转逻辑
        await processLoginSuccess(res, username);
        // ========== ↑↑↑ 修改结束 ↑↑↑ ==========
      } catch (err) {
        console.error(err);
        ElMessage.error(
          err?.response?.data?.message || t("msg.login.registerFail"),
        );
      } finally {
        loading.value = false;
      }
    }
  });
};

const handleLogin = async () => {
  if (!loginFormRef.value) return;
  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        const token = await api.login(loginForm.value);
        await processLoginSuccess(token, loginForm.value.username);
      } catch (err) {
        console.error(err);
        ElMessage.error(t("msg.login.loginFail"));
      } finally {
        loading.value = false;
      }
    }
  });
};

const processAI = () => {
  router.push({ name: "ai" });
};

const processLoginSuccess = async (token, username) => {
  store.setAuth(token);
  // 获取用户信息
  const userData = await api.getUserData({
    pageNum: 1,
    pageSize: 100,
    query: username,
  });
  const current = userData.list.find((u) => u.username === username);
  if (current) {
    store.setRole(current.role);
    store.setUserID(current.id); // 保存用户ID
  }
  // 获取菜单
  const menuList = await api.getMenu();
  store.updateMenuList(menuList, username);
  store.addMenu(router);

  await router.push({ name: "home" });
};
</script>

<style scoped lang="less">
.lang-select {
  position: absolute;
  right: 10px;
  top: 10px;
  filter: brightness(0.7) invert(1);
  display: flex;
}
.img-icon {
  width: 40px;
  height: 40px;
  display: block;
  filter: brightness(0) invert(1);
  margin-left: 10px;
}
.img-icon:hover {
  cursor: pointer;
}
:deep(.el-input__wrapper) {
  padding: 0;
}

.login-page {
  position: relative;
  width: 100%;
  height: 100vh;
  background: url("@/assets/images/background.png") no-repeat center center;
  background-size: cover;
  display: flex;
  justify-content: center;
  align-items: center;

  .overlay {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(8px);
  }

  .login-card {
    position: relative;
    z-index: 1;
    width: 500px;
    padding: 40px 30px;
    border-radius: 16px;
    box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);

    .title {
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 0 0 24px 0;
      font-size: 24px;
      color: #303133;
    }

    .form-container {
      .el-form-item {
        margin-bottom: 20px;
      }

      .input-field {
        height: 40px;
      }

      .el-form-item:not(.password) .input-field {
        width: 100%;
      }

      .password .input-field {
        flex: 1;
        width: auto;
      }

      .password .password-view {
        margin-left: 8px;
        cursor: pointer;
      }

      :deep(.el-input__wrapper) {
        height: 40px;
      }

      :deep(.el-input__inner) {
        border: 1px solid #ccc;
        background: #f5f7fa;
        border-radius: 8px;
        height: 40px;
        padding: 0 15px;
        transition:
          border-color 0.3s,
          box-shadow 0.3s;

        &:focus {
          border-color: #409eff;
          box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2);
        }
      }
    }

    .button-row {
      display: flex;
      align-items: center;
      margin-top: 10px;
    }

    .btn-full {
      flex: 1;
      height: 44px;
      font-size: 16px;
      border-radius: 8px;
    }

    .link-text {
      margin-left: 16px;
      color: #409eff;
      cursor: pointer;
      font-size: 14px;
      user-select: none;

      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>

<!-- <template>
  <div @click="click()">
    <h1>{{ count }}</h1>
    <h1>{{ doubleCount }}</h1>
    <h1>{{ baseNum }}</h1>
  </div>
</template>
<script setup>
import { computed, onMounted, reactive, ref, watch } from "vue";
let count = ref(1);
let baseNum = reactive(6);
let doubleCount;
doubleCount = computed(() => {
  let tempRes = count.value * 2;
  //假如count.value值没有变化则永远不会被打印
  console.log("computed happened");
  return tempRes + baseNum;
});
const click = () => {
  count.value += 0;
  baseNum += 2;
  console.log(doubleCount.value);
  console.log(baseNum);
};

watch(doubleCount, () => {
  console.log("watch function");
});
</script>
 -->

<!-- <template>
  <div>
    <input v-model="data" placeholder="wc" />
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from "vue";
const data = ref("大傻逼");

onMounted(() => {
  if (data.value.length > 1) {
    data.value = data.value[0] + "x".repeat(data.value.length - 1);
  }
});

watch(data, () => {
  if (data.value.length > 1) {
    data.value = data.value[0] + "x".repeat(data.value.length - 1);
  }
});

function thisTest() {
  console.log(this);
}
thisTest();
</script> -->
