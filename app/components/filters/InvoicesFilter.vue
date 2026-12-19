<template>
    <form @submit.prevent="emit('getRecords')">
        <div class="grid sm:grid-cols-4 gap-4">
            <div>
                <InputText fluid placeholder="Number" v-model="params.number" />
            </div>
            <div>
                <Select
                    fluid
                    showClear
                    placeholder="Status"
                    :options="statuses"
                    optionLabel="label"
                    optionValue="value"
                    v-model="params.status"
                />
            </div>
            <div>
                <Select
                    fluid
                    showClear
                    placeholder="Payment"
                    :options="paymentStatuses"
                    optionLabel="label"
                    optionValue="value"
                    v-model="params.paymentStatus"
                />
            </div>
            <div>
                <ListsCurrenciesList
                    placeholder="Currency"
                    showClear
                    v-model="params.currency"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Issued From"
                    v-model="params.issueDateFrom"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Issued To"
                    v-model="params.issueDateTo"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Due From"
                    v-model="params.dueDateFrom"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Due To"
                    v-model="params.dueDateTo"
                />
            </div>
            <div>
                <Button
                    type="submit"
                    severity="secondary"
                    icon="pi pi-search"
                    label="Search"
                />
                <Button
                    class="ms-2"
                    severity="secondary"
                    icon="pi pi-filter-slash"
                    label="Clear"
                    @click="clearClicked"
                />
            </div>
        </div>
    </form>
</template>
<script setup>
const params = defineModel("params");
const emit = defineEmits(["getRecords"]);

const statuses = [
    { label: "Draft", value: "draft" },
    { label: "Issued", value: "issued" },
    { label: "Void", value: "void" },
];
const paymentStatuses = [
    { label: "Paid", value: "paid" },
    { label: "Unpaid", value: "unpaid" },
    { label: "Overdue", value: "overdue" },
];

const clearClicked = () => {
    for (const key of [
        "number",
        "status",
        "paymentStatus",
        "currency",
        "issueDateFrom",
        "issueDateTo",
        "dueDateFrom",
        "dueDateTo",
    ]) {
        params.value[key] = null;
    }
    params.value.page = 1;
    emit("getRecords");
};
</script>
