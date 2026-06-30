<script setup>
import { computed } from "vue";
import eyeOpening from "@/assets/svg/eye-open.svg";
import eyeClosing from "@/assets/svg/eye.svg";

const props = defineProps(["switchIndex"]);
const switchIndex = computed(() => props.switchIndex);
</script>
<template>
  <div class="eyes-container">
    <div class="eye-trigger">
      <img
        :src="switchIndex === true ? eyeOpening : eyeClosing"
        alt="eyeOpening"
        class="lang-icon"
        :class="switchIndex === true ? 'eye-open-icon' : 'eye-close-icon'"
      />
    </div>
  </div>
</template>
<style lang="less" scoped>
.eyes-container {
  display: flex;
  justify-content: center;
  align-items: center;
  .eye-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    .lang-icon {
      filter: invert(0.3);
    }
    .eye-open-icon {
      width: 30px;
      height: 30px;
      display: block;
    }
    .eye-close-icon {
      width: 30px;
      height: 20px;
      display: block;
    }
  }
}
</style>
