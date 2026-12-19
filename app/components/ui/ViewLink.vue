<template>
    <a
        v-if="recordId"
        class="ms-2 print:hidden"
        href="javascript:;"
        @click="viewRecord(path, variable, recordId)"
    >
        <i class="pi pi-arrow-up-right"></i>
    </a>
</template>
<script setup>
const props = defineProps({
    path: {
        type: String,
        required: true,
    },
    variable: {
        type: String,
        required: true,
    },
    recordId: {
        type: Number,
    },
});
</script>
