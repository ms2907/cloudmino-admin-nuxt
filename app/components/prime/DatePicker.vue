<template>
    <DatePicker
        date-format="yy-mm-dd"
        updateModelType="string"
        showIcon
        fluid
        showButtonBar
        :placeholder="placeholder"
        :showOnFocus="false"
        :minDate="toDate(props.minDate)"
        :maxDate="toDate(props.maxDate)"
        v-model="value"
    />
</template>

<script setup>
const value = defineModel("value");
const props = defineProps({
    placeholder: {
        type: String,
    },
    // YYYY-MM-DD, like the model value
    minDate: {
        type: String,
    },
    maxDate: {
        type: String,
    },
});

// PrimeVue's DatePicker needs Date objects for minDate / maxDate
const toDate = (value) => {
    if (!value) return undefined;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
};
</script>