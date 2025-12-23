<template>
  <AppGrid :dataset="items" :headers="columnNames" />
</template>

<script setup lang="ts">
import AppGrid from './AppGrid.vue';

const { items, columnNames } = defineProps<{
  items: any[];
  columnNames: Record<string, string>;
}>();
</script>
