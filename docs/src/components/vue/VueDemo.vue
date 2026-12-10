<!-- The text goes through Vue's own slot, exactly as in a Vue app. -->
<script setup lang="ts">
import { LineSet } from "lineset/vue";

defineProps<{ text: string }>();
</script>

<template>
  <LineSet>{{ text }}</LineSet>
</template>
