<script setup>
import { driver as createDriver } from "driver.js";
import "driver.js/dist/driver.css";

import { computed } from "vue";
import { useI18n } from "vue-i18n";

import guideIcon from "@/assets/svg/guide.svg";

const props = defineProps({
  effect: { type: String, default: "dark" },
});

const { t } = useI18n();

const guideContent = computed(() => t("msg.navBar.guide"));

const startGuide = () => {
  const guideDriver = createDriver({
    animate: true,
    overlayOpacity: 0.65,
    allowClose: true,
    disableActiveInteraction: true,
    nextBtnText: t("msg.guide.driver.nextBtnText"),
    prevBtnText: t("msg.guide.driver.prevBtnText"),
    doneBtnText: t("msg.guide.driver.doneBtnText"),
  });

  guideDriver.setSteps([
    {
      element: "#guide-aside",
      popover: {
        title: t("msg.guide.driver.steps.aside.title"),
        description: t("msg.guide.driver.steps.aside.desc"),
        side: "right",
        align: "center",
      },
    },
    {
      element: "#guide-breadcrumb",
      popover: {
        title: t("msg.guide.driver.steps.breadcrumb.title"),
        description: t("msg.guide.driver.steps.breadcrumb.desc"),
        side: "bottom",
        align: "start",
      },
    },
    {
      element: "#guide-tags",
      popover: {
        title: t("msg.guide.driver.steps.tags.title"),
        description: t("msg.guide.driver.steps.tags.desc"),
        side: "bottom",
        align: "start",
      },
    },
    {
      element: "#guide-tools",
      popover: {
        title: t("msg.guide.driver.steps.tools.title"),
        description: t("msg.guide.driver.steps.tools.desc"),
        side: "left",
        align: "center",
      },
    },
  ]);

  guideDriver.drive();
};
</script>

<template>
  <div @click="startGuide">
    <el-tooltip :content="guideContent" :effect="effect" placement="bottom">
      <span class="guide-trigger">
        <img :src="guideIcon" alt="guide" class="guide-icon" />
      </span>
    </el-tooltip>
  </div>
</template>

<style scoped lang="less">
.guide-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.guide-icon {
  width: 40px;
  height: 40px;
  filter: brightness(0) invert(1);
}
</style>
