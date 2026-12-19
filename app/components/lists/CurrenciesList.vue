<template>
    <Select fluid :options="['EGP', 'SAR']" v-model="value" />
</template>

<script setup>
const value = defineModel("value");
</script>
