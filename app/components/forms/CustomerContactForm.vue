<template>
    <form @submit.prevent="submit">
        <div class="mb-4 grid grid-cols-3 gap-4">
            <div>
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
            <div class="col-span-2">
                <label class="mb-2 block required">Name</label>
                <InputText autofocus fluid v-model="newRecord.name" />
            </div>
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Job Title</label>
            <InputText fluid v-model="newRecord.jobTitle" />
        </div>
        <div class="mb-4 flex items-center gap-2">
            <ToggleSwitch
                inputId="contact-is-primary"
                v-model="newRecord.isPrimary"
            />
            <label for="contact-is-primary">Primary contact</label>
        </div>
        <div class="mb-4 flex items-center gap-2">
            <ToggleSwitch
                inputId="contact-is-active"
                v-model="newRecord.isActive"
            />
            <label for="contact-is-active">Active</label>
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
        newRecord.value.salutation = props.record.salutation;
        newRecord.value.name = props.record.name;
        newRecord.value.jobTitle = props.record.jobTitle;
        newRecord.value.isPrimary = !!props.record.isPrimary;
        newRecord.value.isActive = !!props.record.isActive;
    }
});

const props = defineProps({
    // Needed to add a contact; an existing contact (record) already knows its customer
    customerId: {
        type: Number,
    },
    record: {
        type: Object,
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const newRecord = ref({
    salutation: null,
    name: null,
    jobTitle: null,
    isPrimary: false,
    isActive: true,
});
const request = ref();

const submit = () => {
    if (!newRecord.value.name) {
        return toast.add({
            severity: "error",
            summary: "Name is required",
            life: 3000,
        });
    }

    const data = {
        ...newRecord.value,
        salutation: newRecord.value.salutation || null,
    };

    if (props.record) {
        request.value = useCustomAxios("update_customer_contact", {
            id: props.record.id,
            ...data,
        });
    } else {
        request.value = useCustomAxios("add_customer_contact", {
            customerId: props.customerId,
            ...data,
        });
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
        }
    },
);
</script>
