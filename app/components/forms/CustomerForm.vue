<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block required">Type</label>
            <SelectButton
                v-model="newRecord.type"
                :options="customerTypes"
                optionLabel="label"
                optionValue="value"
                :allowEmpty="false"
            />
        </div>
        <div class="mb-4 grid grid-cols-3 gap-4">
            <div v-if="newRecord.type === 'individual'">
                <label class="mb-2 block">Salutation</label>
                <Select
                    editable
                    showClear
                    fluid
                    :options="salutations"
                    :maxlength="20"
                    v-model="newRecord.salutation"
                />
            </div>
            <div
                :class="
                    newRecord.type === 'individual' ? 'col-span-2' : 'col-span-3'
                "
            >
                <label class="mb-2 block required">Name</label>
                <InputText autofocus fluid v-model="newRecord.name" />
            </div>
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Field</label>
            <InputText fluid v-model="newRecord.field" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Address</label>
            <InputText fluid v-model="newRecord.address" />
        </div>
        <div class="mb-4 grid sm:grid-cols-2 gap-4">
            <div>
                <label class="mb-2 block">City</label>
                <InputText fluid v-model="newRecord.city" />
            </div>
            <div>
                <label class="mb-2 block">Country</label>
                <InputText fluid v-model="newRecord.country" />
            </div>
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Tax Number</label>
            <InputText fluid v-model="newRecord.taxNumber" />
        </div>
        <div class="mb-4 flex items-center gap-2">
            <ToggleSwitch
                inputId="customer-is-active"
                v-model="newRecord.isActive"
            />
            <label for="customer-is-active">Active</label>
        </div>
        <div>
            <Button
                type="submit"
                label="Submit"
                icon="pi pi-check"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
onBeforeMount(() => {
    if (props.record) {
        newRecord.value.type = props.record.type ?? "individual";
        newRecord.value.salutation = props.record.salutation;
        newRecord.value.name = props.record.name;
        newRecord.value.field = props.record.field;
        newRecord.value.address = props.record.address;
        newRecord.value.city = props.record.city;
        newRecord.value.country = props.record.country;
        newRecord.value.taxNumber = props.record.taxNumber;
        newRecord.value.isActive = !!props.record.isActive;
    }
});

const props = defineProps({
    record: {
        type: Object,
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const emptyRecord = () => ({
    type: "individual",
    salutation: null,
    name: null,
    field: null,
    address: null,
    city: null,
    country: null,
    taxNumber: null,
    isActive: true,
});
const newRecord = ref(emptyRecord());
const request = ref();

const submit = () => {
    if (!newRecord.value.name) {
        return toast.add({
            severity: "error",
            summary: "Name is required",
            life: 3000,
        });
    }

    // A salutation only applies to individuals; companies have contacts instead
    const data = {
        ...newRecord.value,
        salutation:
            newRecord.value.type === "individual"
                ? newRecord.value.salutation || null
                : null,
    };

    if (props.record) {
        request.value = useCustomAxios("update_customer", {
            id: props.record.id,
            ...data,
        });
    } else {
        request.value = useCustomAxios("add_customer", data);
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
            if (!props.record) {
                newRecord.value = emptyRecord();
            }
        }
    },
);
</script>
