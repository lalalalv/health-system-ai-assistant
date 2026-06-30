<template>
  <div class="announcement-page">
    <!-- 顶部卡片：置顶公告/最新公告 -->
    <div class="banner-row">
      <el-card class="banner-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span>{{ $t("msg.announcement.banner.top") }}</span>
            <el-button text type="primary" @click="refreshTop">
              {{ $t("msg.universal.refresh") }}
            </el-button>
          </div>
        </template>

        <div v-if="topList.length === 0" class="empty-hint">
          {{ $t("msg.announcement.empty.top") }}
        </div>

        <el-tag
          v-for="item in topList"
          :key="item.id"
          class="tag-item"
          type="warning"
          effect="plain"
          @click="openDetail(item.id)"
        >
          {{ item.title }}
        </el-tag>
      </el-card>

      <el-card class="banner-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span>{{ $t("msg.announcement.banner.latest") }}</span>
            <div class="right">
              <el-input-number
                v-model="latestLimit"
                :min="1"
                :max="50"
                size="small"
              />
              <el-button text type="primary" @click="refreshLatest">
                {{ $t("msg.universal.refresh") }}
              </el-button>
            </div>
          </div>
        </template>

        <div v-if="latestList.length === 0" class="empty-hint">
          {{ $t("msg.announcement.empty.latest") }}
        </div>

        <el-tag
          v-for="item in latestList"
          :key="item.id"
          class="tag-item"
          type="info"
          effect="plain"
          @click="openDetail(item.id)"
        >
          {{ item.title }}
        </el-tag>
      </el-card>
    </div>

    <!-- 查询区 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="queryForm" inline class="search-form">
        <el-form-item :label="$t('msg.announcement.search.keyword')">
          <el-input
            v-model="queryForm.query"
            :placeholder="$t('msg.announcement.search.keywordPlaceholder')"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.search.type')">
          <el-select
            v-model="queryForm.type"
            :placeholder="$t('msg.announcement.search.all')"
            clearable
            style="width: 140px"
          >
            <!-- value 保持中文，不影响后端；label 国际化 -->
            <el-option
              :label="$t('msg.announcement.type.activity')"
              value="活动"
            />
            <el-option
              :label="$t('msg.announcement.type.policy')"
              value="政策"
            />
            <el-option
              :label="$t('msg.announcement.type.notice')"
              value="通知"
            />
            <el-option :label="$t('msg.announcement.type.live')" value="直播" />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.search.status')">
          <el-select
            v-model="queryForm.status"
            :placeholder="$t('msg.announcement.search.all')"
            clearable
            style="width: 140px"
          >
            <el-option
              :label="$t('msg.announcement.status.published')"
              value="发布"
            />
            <el-option
              :label="$t('msg.announcement.status.draft')"
              value="草稿"
            />
            <el-option
              :label="$t('msg.announcement.status.ended')"
              value="已结束"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.search.date')">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="~"
            :start-placeholder="$t('msg.announcement.search.start')"
            :end-placeholder="$t('msg.announcement.search.end')"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            {{ $t("msg.announcement.actions.search") }}
          </el-button>
          <el-button @click="handleReset">
            {{ $t("msg.announcement.actions.reset") }}
          </el-button>

          <!--  只有管理员才显示“新增公告” -->
          <el-button v-if="isAdmin" type="success" @click="openCreate">
            {{ $t("msg.announcement.actions.create") }}
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区 -->
    <el-card class="table-card" shadow="never">
      <el-table
        :data="tableData"
        v-loading="loading"
        border
        stripe
        row-key="id"
        class="announcement-table"
      >
        <el-table-column
          prop="id"
          :label="$t('msg.announcement.table.id')"
          width="80"
        />

        <el-table-column
          :label="$t('msg.announcement.table.title')"
          min-width="220"
        >
          <template #default="{ row }">
            <div class="title-cell">
              <el-tag
                v-if="row.isTop"
                type="warning"
                size="small"
                effect="dark"
              >
                {{ $t("msg.announcement.table.top") }}
              </el-tag>
              <span class="title" @click="openDetail(row.id)">{{
                row.title
              }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          prop="type"
          :label="$t('msg.announcement.table.type')"
          width="110"
        />
        <el-table-column
          prop="status"
          :label="$t('msg.announcement.table.status')"
          width="110"
        />
        <el-table-column
          prop="publisherName"
          :label="$t('msg.announcement.table.publisher')"
          width="140"
        />
        <el-table-column
          prop="viewCount"
          :label="$t('msg.announcement.table.views')"
          width="90"
        />
        <el-table-column
          prop="publishTime"
          :label="$t('msg.announcement.table.publishTime')"
          width="180"
        />
        <el-table-column
          prop="createTime"
          :label="$t('msg.announcement.table.createTime')"
          width="180"
        />

        <!--  操作列：普通用户只允许“详情”，管理员才有编辑/更多 -->
        <el-table-column
          :label="$t('msg.announcement.table.actions')"
          width="320"
          fixed="right"
          style="display: flex; gap: 5px"
        >
          <template #default="{ row }">
            <!-- 详情：所有人可见 -->
            <el-button size="small" type="primary" @click="openDetail(row.id)">
              {{ $t("msg.announcement.actions.detail") }}
            </el-button>

            <!-- 编辑：仅管理员 -->
            <el-button v-if="isAdmin" size="small" @click="openEdit(row.id)">
              {{ $t("msg.announcement.actions.edit") }}
            </el-button>

            <!-- 更多：仅管理员 -->
            <el-dropdown
              v-if="isAdmin"
              @command="(cmd) => handleMore(cmd, row)"
            >
              <el-button size="small" type="info">
                {{ $t("msg.announcement.actions.more") }}
                <el-icon class="el-icon--right"><arrow-down /></el-icon>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <!--  一旦置顶，不允许设置状态：全部禁用 -->
                  <el-dropdown-item
                    command="publish"
                    :disabled="row.isTop === true || row.status === '发布'"
                  >
                    {{ $t("msg.announcement.more.setPublished") }}
                  </el-dropdown-item>

                  <el-dropdown-item
                    command="draft"
                    :disabled="row.isTop === true || row.status === '草稿'"
                  >
                    {{ $t("msg.announcement.more.setDraft") }}
                  </el-dropdown-item>

                  <el-dropdown-item
                    command="end"
                    :disabled="row.isTop === true || row.status === '已结束'"
                  >
                    {{ $t("msg.announcement.more.setEnded") }}
                  </el-dropdown-item>

                  <!--  必须发布才能置顶：非发布状态禁用“置顶” -->
                  <el-dropdown-item
                    command="topOn"
                    :disabled="row.isTop === true || row.status !== '发布'"
                  >
                    {{ $t("msg.announcement.more.topOn") }}
                  </el-dropdown-item>

                  <!-- 取消置顶不要求发布状态（因为取消置顶本身不改变状态） -->
                  <el-dropdown-item
                    command="topOff"
                    :disabled="row.isTop === false"
                  >
                    {{ $t("msg.announcement.more.topOff") }}
                  </el-dropdown-item>

                  <el-dropdown-item command="delete" divided>
                    {{ $t("msg.announcement.actions.delete") }}
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          background
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          :current-page="pageNum"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          @current-change="onPageChange"
          @size-change="onSizeChange"
        />
      </div>
    </el-card>

    <!-- 新增/编辑弹窗（仅管理员可打开，但这里仍保留组件结构） -->
    <el-dialog
      v-model="editDialogVisible"
      :title="
        editMode === 'create'
          ? $t('msg.announcement.dialog.createTitle')
          : $t('msg.announcement.dialog.editTitle')
      "
      width="860px"
      destroy-on-close
    >
      <el-form
        ref="editFormRef"
        :model="editForm"
        :rules="editRules"
        label-width="110px"
        class="edit-form"
      >
        <el-form-item :label="$t('msg.announcement.form.title')" prop="title">
          <el-input
            v-model="editForm.title"
            :placeholder="$t('msg.announcement.form.titlePlaceholder')"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item
          :label="$t('msg.announcement.form.content')"
          prop="content"
        >
          <el-input
            v-model="editForm.content"
            type="textarea"
            :rows="6"
            :placeholder="$t('msg.announcement.form.contentPlaceholder')"
            maxlength="2000"
            show-word-limit
          />
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.type')" prop="type">
          <el-select
            v-model="editForm.type"
            :placeholder="$t('msg.announcement.form.typePlaceholder')"
            style="width: 200px"
          >
            <el-option
              :label="$t('msg.announcement.type.activity')"
              value="活动"
            />
            <el-option
              :label="$t('msg.announcement.type.policy')"
              value="政策"
            />
            <el-option
              :label="$t('msg.announcement.type.notice')"
              value="通知"
            />
            <el-option :label="$t('msg.announcement.type.live')" value="直播" />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.status')" prop="status">
          <el-select
            v-model="editForm.status"
            :placeholder="$t('msg.announcement.form.statusPlaceholder')"
            style="width: 200px"
          >
            <el-option
              :label="$t('msg.announcement.status.draft')"
              value="草稿"
            />
            <el-option
              :label="$t('msg.announcement.status.published')"
              value="发布"
            />
            <el-option
              :label="$t('msg.announcement.status.ended')"
              value="已结束"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.publishTime')">
          <el-date-picker
            v-model="editForm.publishTime"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            :placeholder="$t('msg.announcement.form.optional')"
          />
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.activityTime')">
          <el-date-picker
            v-model="activityRange"
            type="datetimerange"
            range-separator="~"
            :start-placeholder="$t('msg.announcement.search.start')"
            :end-placeholder="$t('msg.announcement.search.end')"
            value-format="YYYY-MM-DDTHH:mm:ss"
            clearable
          />
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.tags')">
          <el-input
            v-model="editForm.tags"
            :placeholder="$t('msg.announcement.form.tagsPlaceholder')"
          />
        </el-form-item>

        <el-form-item :label="$t('msg.announcement.form.isTop')">
          <el-switch v-model="editForm.isTop" />
        </el-form-item>

        <!--  发布者ID：改成 Home.vue 图二那种下拉可搜索，并且必须存在 -->
        <!-- Home.vue 的模式就是 el-select filterable + userOptions :contentReference[oaicite:2]{index=2} -->
        <el-form-item
          :label="$t('msg.announcement.form.publisherId')"
          prop="publisherId"
        >
          <el-select
            v-model="editForm.publisherId"
            filterable
            clearable
            style="width: 100%"
            :placeholder="$t('msg.vital.addDialog.userIdSelectPlaceholder')"
            @change="onPublisherChange"
          >
            <el-option
              v-for="opt in userOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>

        <!--  发布者姓名：根据 publisherId 自动填充且必须存在 -->
        <el-form-item
          :label="$t('msg.announcement.form.publisherName')"
          prop="publisherName"
        >
          <el-input
            v-model="editForm.publisherName"
            :placeholder="$t('msg.announcement.form.publisherNamePlaceholder')"
            disabled
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="editDialogVisible = false">
          {{ $t("msg.universal.cancel") }}
        </el-button>
        <el-button type="primary" :loading="saving" @click="submitEdit">
          {{ $t("msg.universal.save") }}
        </el-button>
      </template>
    </el-dialog>

    <!-- 详情抽屉 -->
    <el-drawer
      v-model="detailVisible"
      :title="$t('msg.announcement.detail.title')"
      size="520px"
      destroy-on-close
    >
      <div v-loading="detailLoading" class="detail-wrap" v-if="detailData">
        <div class="detail-title">
          <el-tag v-if="detailData.isTop" type="warning" effect="dark">
            {{ $t("msg.announcement.table.top") }}
          </el-tag>
          <h3>{{ detailData.title }}</h3>
        </div>

        <div class="meta">
          <div class="item">
            <span class="k">{{ $t("msg.announcement.table.type") }}：</span>
            <span class="v">{{ detailData.type }}</span>
          </div>
          <div class="item">
            <span class="k">{{ $t("msg.announcement.table.status") }}：</span>
            <span class="v">{{ detailData.status }}</span>
          </div>
          <div class="item">
            <span class="k"
              >{{ $t("msg.announcement.table.publisher") }}：</span
            >
            <span class="v">{{ detailData.publisherName }}</span>
          </div>
          <div class="item">
            <span class="k">{{ $t("msg.announcement.table.views") }}：</span>
            <span class="v">{{ detailData.viewCount }}</span>
          </div>
          <div class="item">
            <span class="k"
              >{{ $t("msg.announcement.table.publishTime") }}：</span
            >
            <span class="v">{{ detailData.publishTime }}</span>
          </div>
          <div class="item">
            <span class="k"
              >{{ $t("msg.announcement.table.createTime") }}：</span
            >
            <span class="v">{{ detailData.createTime }}</span>
          </div>

          <div class="item" v-if="detailData.startTime">
            <span class="k"
              >{{ $t("msg.announcement.detail.activityTime") }}：</span
            >
            <span class="v"
              >{{ detailData.startTime }} ~ {{ detailData.endTime }}</span
            >
          </div>

          <div class="item" v-if="detailData.tags">
            <span class="k">{{ $t("msg.announcement.detail.tag") }}：</span>
            <span class="v">{{ detailData.tags }}</span>
          </div>
        </div>

        <el-divider />

        <div class="content">
          {{ detailData.content }}
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import api from "@/api/api";
import { useI18n } from "vue-i18n";
import { useAllDataStore } from "@/stores";

const { t } = useI18n();
const store = useAllDataStore();

/**
 *  权限判断：参考 Home.vue 的写法，它用 store.state.role 判断超级管理员 :contentReference[oaicite:3]{index=3}
 * 这里统一：role === "超级管理员" 才能编辑/新增/更多操作
 */
const currentRole = ref(store.state.role);
const isAdmin = ref(currentRole.value === "超级管理员");

// 列表查询/分页
const loading = ref(false);
const tableData = ref([]);
const total = ref(0);
const pageNum = ref(1);
const pageSize = ref(10);

const queryForm = reactive({
  query: "",
  type: "",
  status: "",
  startDate: "",
  endDate: "",
});
const dateRange = ref([]);

// 顶部置顶/最新
const topList = ref([]);
const latestList = ref([]);
const latestLimit = ref(5);

// 详情
const detailVisible = ref(false);
const detailLoading = ref(false);
const detailData = ref(null);

// 新增/编辑
const editDialogVisible = ref(false);
const editMode = ref("create"); // create | edit
const saving = ref(false);

const editFormRef = ref(null);
const editForm = reactive({
  id: undefined,
  title: "",
  content: "",
  type: "通知",
  status: "草稿",
  publishTime: "",
  startTime: "",
  endTime: "",
  publisherId: null, //  必须选择存在用户
  publisherName: "", //  根据 publisherId 自动填充
  isTop: false,
  tags: "",
});
const activityRange = ref([]);

/**
 *  用户下拉选项：完全复用 Home.vue 的模式（el-select + userOptions）:contentReference[oaicite:4]{index=4}
 * 用户数据来源：api.getUserData（已在 api.js 里提供）:contentReference[oaicite:5]{index=5}
 */
const userOptions = ref([]); // [{value:id,label:"name (ID:x)"}]
const userIdToName = ref({}); // { [id]: username }

const editRules = {
  title: [
    {
      required: true,
      message: t("msg.announcement.form.titlePlaceholder"),
      trigger: "blur",
    },
  ],
  content: [
    {
      required: true,
      message: t("msg.announcement.form.contentPlaceholder"),
      trigger: "blur",
    },
  ],
  type: [
    {
      required: true,
      message: t("msg.announcement.form.typePlaceholder"),
      trigger: "change",
    },
  ],
  status: [
    {
      required: true,
      message: t("msg.announcement.form.statusPlaceholder"),
      trigger: "change",
    },
  ],
  publisherId: [
    //  必须存在：只能通过下拉选
    {
      required: true,
      message: t("msg.vital.validate.userIdRequired"),
      trigger: "change",
    },
    {
      validator: (_, v, cb) => {
        if (!v) return cb();
        if (userIdToName.value[v]) return cb();
        cb(new Error(t("msg.vital.validate.userIdRequired")));
      },
      trigger: "change",
    },
  ],
  publisherName: [
    {
      required: true,
      message: t("msg.announcement.form.publisherName"),
      trigger: "blur",
    },
  ],
};

function syncDateRangeToQuery() {
  queryForm.startDate = dateRange.value?.[0] || "";
  queryForm.endDate = dateRange.value?.[1] || "";
}

async function fetchList() {
  loading.value = true;
  try {
    const res = await api.getAnnouncementList({
      ...queryForm,
      pageNum: pageNum.value,
      pageSize: pageSize.value,
    });
    const body = unwrap(res);
    const payload = body.data || {};
    tableData.value = payload.list || [];
    total.value = payload.total || 0;
  } catch (e) {
    ElMessage.error(t("msg.announcement.message.fetchListFail"));
  } finally {
    loading.value = false;
  }
}

function handleSearch() {
  syncDateRangeToQuery();
  pageNum.value = 1;
  fetchList();
}

function handleReset() {
  queryForm.query = "";
  queryForm.type = "";
  queryForm.status = "";
  queryForm.startDate = "";
  queryForm.endDate = "";
  dateRange.value = [];
  pageNum.value = 1;
  pageSize.value = 10;
  fetchList();
}

function onPageChange(p) {
  pageNum.value = p;
  fetchList();
}

function onSizeChange(s) {
  pageSize.value = s;
  pageNum.value = 1;
  fetchList();
}

// 详情
async function openDetail(id) {
  detailVisible.value = true;
  detailLoading.value = true;
  detailData.value = null;
  try {
    const res = await api.getAnnouncementDetail({ id });
    const d = res && res.code !== undefined ? res.data : res;
    detailData.value = d;
  } catch (e) {
    ElMessage.error(t("msg.announcement.message.fetchDetailFail"));
  } finally {
    detailLoading.value = false;
  }
}

// 解包函数（兼容 request/axios 返回）
function unwrap(res) {
  if (res && res.data && typeof res.data === "object" && "code" in res.data)
    return res.data;
  if (res && typeof res === "object" && "code" in res) return res;
  return { code: 200, data: res };
}

// ======  用户列表加载：用于发布者选择 ======
async function loadUserOptions() {
  try {
    // api.getUserData 已在 api.js 中定义，调用 /user/get/list :contentReference[oaicite:6]{index=6}
    const res = await api.getUserData({
      pageNum: 1,
      pageSize: 1000,
      query: "",
    });
    const body = unwrap(res);
    const list = body.data?.list || body.list || [];

    const map = {};
    const opts = list.map((u) => {
      map[u.id] = u.username;
      return { value: u.id, label: `${u.username} (ID:${u.id})` };
    });

    userIdToName.value = map;
    userOptions.value = opts;
  } catch (e) {
    userIdToName.value = {};
    userOptions.value = [];
  }
}

function onPublisherChange(v) {
  if (!v) {
    editForm.publisherName = "";
    return;
  }
  editForm.publisherName = userIdToName.value[v] || "";
}

// 新增/编辑
function resetEditForm() {
  editForm.id = undefined;
  editForm.title = "";
  editForm.content = "";
  editForm.type = "通知";
  editForm.status = "草稿";
  editForm.publishTime = "";
  editForm.startTime = "";
  editForm.endTime = "";
  editForm.publisherId = null;
  editForm.publisherName = "";
  editForm.isTop = false;
  editForm.tags = "";
  activityRange.value = [];
}

function openCreate() {
  //  普通用户禁止
  if (!isAdmin.value) return;
  editMode.value = "create";
  resetEditForm();
  editDialogVisible.value = true;
}

async function openEdit(id) {
  //  普通用户禁止
  if (!isAdmin.value) return;

  editMode.value = "edit";
  resetEditForm();
  editDialogVisible.value = true;

  try {
    const res = await api.getAnnouncementDetail({ id });
    const body = unwrap(res);
    const d = body.data || body;

    if (!d || !d.id) {
      ElMessage.error(t("msg.announcement.message.loadEditNoId"));
      return;
    }

    editForm.id = d.id;
    editForm.title = d.title || "";
    editForm.content = d.content || "";
    editForm.type = d.type || "通知";
    editForm.status = d.status || "草稿";
    editForm.publishTime = d.publishTime || "";
    editForm.startTime = d.startTime || "";
    editForm.endTime = d.endTime || "";
    editForm.publisherId = d.publisherId ?? null;
    editForm.publisherName =
      d.publisherName ||
      (editForm.publisherId
        ? userIdToName.value[editForm.publisherId] || ""
        : "");
    editForm.isTop = !!d.isTop;
    editForm.tags = d.tags || "";

    if (editForm.startTime && editForm.endTime) {
      activityRange.value = [editForm.startTime, editForm.endTime];
    }
  } catch (e) {
    ElMessage.error(t("msg.announcement.message.loadEditFail"));
  }
}

function syncActivityRangeToForm() {
  editForm.startTime = activityRange.value?.[0] || "";
  editForm.endTime = activityRange.value?.[1] || "";
}

async function submitEdit() {
  //  普通用户禁止
  if (!isAdmin.value) return;

  if (!editFormRef.value) return;

  await editFormRef.value.validate(async (ok) => {
    if (!ok) return;

    // 再次确保用户存在（防止 userOptions 未加载或被清空）
    if (!editForm.publisherId || !userIdToName.value[editForm.publisherId]) {
      ElMessage.error(t("msg.vital.validate.userIdRequired"));
      return;
    }
    if (!editForm.publisherName) {
      ElMessage.error(t("msg.announcement.form.publisherName"));
      return;
    }

    syncActivityRangeToForm();

    if (editMode.value === "edit" && !editForm.id) {
      ElMessage.error(t("msg.announcement.message.loadEditNoId"));
      return;
    }

    saving.value = true;
    try {
      if (editMode.value === "create") {
        await api.addAnnouncement({ ...editForm });
        ElMessage.success(t("msg.announcement.message.createSuccess"));
      } else {
        await api.updateAnnouncement({ ...editForm });
        ElMessage.success(t("msg.announcement.message.updateSuccess"));
      }

      editDialogVisible.value = false;
      fetchList();
      refreshTop();
      refreshLatest();
    } catch (e) {
      ElMessage.error(
        editMode.value === "create"
          ? t("msg.announcement.message.createFail")
          : t("msg.announcement.message.updateFail")
      );
    } finally {
      saving.value = false;
    }
  });
}

// 更多操作：仅管理员
async function handleMore(cmd, row) {
  if (!isAdmin.value) return;

  if (cmd === "delete") {
    await confirmDelete(row.id);
    return;
  }

  //  一旦置顶，不允许设置状态（再做一层兜底拦截）
  if (cmd === "publish") return updateStatus(row, "发布");
  if (cmd === "draft") return updateStatus(row, "草稿");
  if (cmd === "end") return updateStatus(row, "已结束");

  // 必须发布才能置顶（兜底拦截）
  if (cmd === "topOn") return updateTop(row, true);
  if (cmd === "topOff") return updateTop(row, false);
}

async function updateStatus(row, status) {
  // 置顶后禁止改状态
  if (row && row.isTop === true) {
    ElMessage.warning(t("msg.announcement.message.cannotChangeStatusWhenTop"));
    return;
  }

  try {
    await api.updateAnnouncementStatus({ id: row.id, status });
    ElMessage.success(t("msg.announcement.message.statusUpdateSuccess"));
    fetchList();
    refreshTop();
    refreshLatest();
  } catch (e) {
    ElMessage.error(t("msg.announcement.message.statusUpdateFail"));
  }
}

async function updateTop(row, isTop) {
  // 置顶必须是发布状态
  if (isTop === true && row && row.status !== "发布") {
    ElMessage.warning(t("msg.announcement.message.onlyPublishedCanTop"));
    return;
  }

  try {
    await api.updateAnnouncementTop({ id: row.id, isTop });
    ElMessage.success(
      isTop
        ? t("msg.announcement.message.topOnSuccess")
        : t("msg.announcement.message.topOffSuccess")
    );
    fetchList();
    refreshTop();
    refreshLatest();
  } catch (e) {
    ElMessage.error(t("msg.announcement.message.topFail"));
  }
}

async function confirmDelete(id) {
  try {
    await ElMessageBox.confirm(
      t("msg.announcement.confirm.deleteContent"),
      t("msg.universal.title"),
      {
        type: "warning",
        confirmButtonText: t("msg.announcement.confirm.deleteConfirm"),
        cancelButtonText: t("msg.universal.cancel"),
      }
    );
    await api.deleteAnnouncement({ id });
    ElMessage.success(t("msg.announcement.message.deleteSuccess"));
    fetchList();
    refreshTop();
    refreshLatest();
  } catch (e) {
    // 取消不提示
  }
}

// 顶部置顶/最新
async function refreshTop() {
  try {
    const res = await api.getTopAnnouncements();
    const body = unwrap(res);
    topList.value = body.data || [];
  } catch (e) {
    topList.value = [];
  }
}

async function refreshLatest() {
  try {
    const res = await api.getLatestAnnouncements({ limit: latestLimit.value });
    const body = unwrap(res);
    latestList.value = body.data || [];
  } catch (e) {
    latestList.value = [];
  }
}

onMounted(async () => {
  await fetchList();
  await refreshTop();
  await refreshLatest();

  //  只有管理员才需要加载用户列表供“发布者ID选择”
  if (isAdmin.value) {
    await loadUserOptions();
  }
});
</script>

<style lang="less" scoped>
.announcement-page {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .banner-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;

    .banner-card {
      .card-header {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .right {
          display: flex;
          align-items: center;
          gap: 8px;
        }
      }

      .empty-hint {
        color: #999;
        font-size: 13px;
      }

      .tag-item {
        margin-right: 8px;
        margin-bottom: 8px;
        cursor: pointer;
      }
    }
  }

  .search-card {
    .search-form {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 12px;

      :deep(.el-form-item) {
        margin-bottom: 8px;
      }
    }
  }

  .table-card {
    .announcement-table {
      .title-cell {
        display: flex;
        align-items: center;
        gap: 8px;

        .title {
          cursor: pointer;
          color: #409eff;

          &:hover {
            text-decoration: underline;
          }
        }
      }
    }

    .pager {
      display: flex;
      justify-content: flex-end;
      padding-top: 12px;
    }
  }

  .detail-wrap {
    .detail-title {
      display: flex;
      align-items: center;
      gap: 10px;

      h3 {
        margin: 0;
        font-size: 18px;
        line-height: 26px;
      }
    }

    .meta {
      margin-top: 12px;

      .item {
        display: flex;
        margin-bottom: 8px;

        .k {
          width: 90px;
          color: #666;
        }

        .v {
          flex: 1;
          color: #333;
          word-break: break-word;
        }
      }
    }

    .content {
      line-height: 22px;
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
  :deep(.el-table .cell) {
    box-sizing: border-box;
    line-height: 23px;
    overflow: hidden;
    overflow-wrap: break-word;
    padding: 0 12px;
    text-overflow: ellipsis;
    white-space: normal;
    display: flex;
    gap: 25px;
  }
}
</style>
