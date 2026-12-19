<template>
    <Message
        v-if="messages.length"
        severity="error"
        class="mb-4"
        :closable="false"
    >
        <ul class="list-disc ps-4">
            <li v-for="message in messages">{{ message }}</li>
        </ul>
    </Message>
</template>

<script setup>
// Field errors of a failed (422) request, e.g. {"items.1.unitPrice": ["..."]} from the backend
const props = defineProps({
    request: { type: Object },
    // field name prefix => label, e.g. {items: 'Item'} turns "items.1.unitPrice" into "Item 2"
    labels: { type: Object, default: () => ({ items: "Item" }) },
});

const messages = computed(() => {
    const errors = props.request?.error?.response?.data?.errors;
    if (!errors || typeof errors !== "object") return [];
    return Object.entries(errors).flatMap(([field, fieldMessages]) => {
        const match = field.match(/^(\w+)\.(\d+)\./);
        const prefix =
            match && props.labels[match[1]]
                ? `${props.labels[match[1]]} ${Number(match[2]) + 1}: `
                : "";
        return [].concat(fieldMessages).map((message) => prefix + message);
    });
});
</script>
