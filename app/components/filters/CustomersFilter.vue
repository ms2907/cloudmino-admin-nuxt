<template>
    <form @submit.prevent="emit('getRecords')">
        <div class="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
                <InputText fluid placeholder="Name" v-model="params.name" />
            </div>
            <div>
                <InputText fluid placeholder="Field" v-model="params.field" />
            </div>
            <div>
                <Select
                    fluid
                    showClear
                    placeholder="Type"
                    :options="customerTypes"
                    optionLabel="label"
                    optionValue="value"
                    v-model="params.type"
                />
            </div>
            <div>
                <Select
                    fluid
                    showClear
                    placeholder="Status"
                    :options="statuses"
                    optionLabel="label"
                    optionValue="value"
                    v-model="params.isActive"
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
    { label: "Active", value: true },
    { label: "Inactive", value: false },
];

const clearClicked = () => {
    params.value.name = null;
    params.value.field = null;
    params.value.type = null;
    params.value.isActive = null;
    emit("getRecords");
};
</script>
