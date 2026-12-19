<template>
    <Select
        class="w-full"
        filter
        showClear
        checkmark
        :optionValue="props.optionValueProp"
        :optionLabel="props.optionLabelProp"
        :loading="props.isLoadingProp"
        :options="props.optionsProp"
        v-model="optionValue"
    >
    </Select>
</template>
<script setup>
const props = defineProps({
    optionLabelProp: {
        type: String,
    },
    optionValueProp: {
        type: String,
    },
    optionsProp: {
        type: Array,
        required: true,
    },
    isLoadingProp: {
        type: Boolean,
    },
});
const optionValue = defineModel("optionValue");

watch(
    () => props.optionsProp,
    () => {
        if (props.optionsProp.length == 1) {
            optionValue.value = props.optionsProp[0][props.optionValueProp];
        }
    },
);
</script>
