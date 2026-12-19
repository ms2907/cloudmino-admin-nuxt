<template>
    <Tag
        v-if="value == true || value == 1"
        severity="success"
        :value="trueLabel"
    />
    <Tag v-else severity="danger" :value="falseLabel" />
</template>

<script setup>
const props = defineProps({
    value: { required: true },
    trueLabel: {
        type: String,
        default: "Yes",
    },
    falseLabel: {
        type: String,
        default: "No",
    },
});
</script>
