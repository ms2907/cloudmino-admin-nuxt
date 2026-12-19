<template>
    <form @submit.prevent="emit('getRecords')">
        <div class="grid sm:grid-cols-3 gap-4">
            <div>
                <InputText
                    fluid
                    placeholder="Customer Name"
                    v-model="params.customerName"
                />
            </div>
            <div>
                <InputNumber
                    fluid
                    placeholder="Amount"
                    v-model="params.amountGreaterThan"
                />
            </div>
            <div>
                <InputNumber
                    fluid
                    placeholder="Amount"
                    v-model="params.amountLessThan"
                />
            </div>
            <div>
                <ListsCurrenciesList
                    placeholder="Currency"
                    v-model="params.currency"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Date From"
                    v-model="params.dateFrom"
                />
            </div>
            <div>
                <PrimeDatePicker
                    placeholder="Date To"
                    v-model="params.dateTo"
                />
            </div>
            <div>
                <InputText
                    fluid
                    placeholder="Description"
                    v-model="params.description"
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
onBeforeMount(() => {
    // getRequiredData();
});
const params = defineModel("params");
const emit = defineEmits(["getRecords"]);
const requiredData = ref();

const getRequiredData = () => {
    requiredData.value = useCustomAxios("get_customer_payments_filter_data");
};

const clearClicked = () => {
    params.value.customerName = null;
    params.value.amountGreaterThan = null;
    params.value.amountLessThan = null;
    params.value.currency = null;
    params.value.dateFrom = null;
    params.value.dateTo = null;
    params.value.description = null;
    emit("getRecords");
};
</script>
