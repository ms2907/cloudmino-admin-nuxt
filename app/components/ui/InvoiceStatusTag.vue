<template>
    <span class="inline-flex flex-wrap gap-1">
        <Tag v-if="status === 'draft'" severity="secondary" value="Draft" />
        <Tag v-else-if="status === 'void'" severity="contrast" value="Void" />
        <template v-else-if="status === 'issued'">
            <Tag v-if="Number(balance) <= 0" severity="success" value="Paid" />
            <Tag
                v-else-if="Number(amountPaid) > 0"
                severity="warn"
                value="Partially paid"
            />
            <Tag v-else severity="info" value="Unpaid" />
            <Tag
                v-if="Number(balance) > 0 && dueDate && dueDate < today"
                severity="danger"
                value="Overdue"
            />
        </template>
    </span>
</template>

<script setup>
const props = defineProps({
    status: { type: String, required: true },
    balance: {},
    amountPaid: {},
    dueDate: { type: String },
});
const today = toLocaleDate(new Date());
</script>
