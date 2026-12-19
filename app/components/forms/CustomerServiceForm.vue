<template>
    <form @submit.prevent="submit">
        <UiRequestErrors :request="request" />
        <div class="mb-4">
            <label class="mb-2 block">Service</label>
            <InputText fluid v-model="newRecord.service" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Description</label>
            <Textarea fluid autoResize rows="2" v-model="newRecord.description" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Billing</label>
            <SelectButton
                :options="billingTypes"
                optionLabel="label"
                optionValue="value"
                :allowEmpty="false"
                v-model="newRecord.billingType"
            />
        </div>
        <div
            v-if="newRecord.billingType === 'recurring'"
            class="mb-4 grid grid-cols-2 gap-4"
        >
            <div>
                <label class="mb-2 block">Every</label>
                <InputNumber
                    fluid
                    showButtons
                    :min="1"
                    v-model="newRecord.intervalCount"
                />
            </div>
            <div>
                <label class="mb-2 block">&nbsp;</label>
                <Select
                    fluid
                    :options="intervalUnits"
                    optionLabel="label"
                    optionValue="value"
                    v-model="newRecord.intervalUnit"
                />
            </div>
        </div>
        <div class="mb-4 grid grid-cols-3 gap-4">
            <div>
                <label class="mb-2 block">Unit Price</label>
                <InputNumber
                    fluid
                    :minFractionDigits="2"
                    :maxFractionDigits="2"
                    v-model="newRecord.unitPrice"
                />
            </div>
            <div>
                <label class="mb-2 block">Quantity</label>
                <InputNumber
                    fluid
                    :maxFractionDigits="2"
                    v-model="newRecord.quantity"
                />
            </div>
            <div>
                <label class="mb-2 block">Currency</label>
                <ListsCurrenciesList
                    v-model="newRecord.currency"
                />
            </div>
        </div>
        <div class="mb-4 grid grid-cols-2 gap-4">
            <div>
                <label class="mb-2 block">Start Date</label>
                <PrimeDatePicker
                    v-model="newRecord.startDate"
                />
            </div>
            <div>
                <label class="mb-2 block">End Date (optional)</label>
                <PrimeDatePicker
                    :minDate="newRecord.startDate"
                    v-model="newRecord.endDate"
                />
            </div>
        </div>
        <template v-if="props.customerServiceProp">
            <div class="mb-4 grid grid-cols-2 gap-4">
                <div>
                    <label class="mb-2 block">Status</label>
                    <Select
                        fluid
                        :options="statuses"
                        optionLabel="label"
                        optionValue="value"
                        v-model="newRecord.status"
                    />
                </div>
                <div>
                    <label class="mb-2 block">Next Billing Date</label>
                    <PrimeDatePicker v-model="newRecord.nextBillingDate" />
                </div>
            </div>
            <Message
                v-if="isResuming"
                severity="warn"
                class="mb-4"
                :closable="false"
            >
                Periods from the next billing date will be billed. Move it
                forward to skip the paused months.
            </Message>
        </template>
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
const props = defineProps({
    customerIdProp: {
        type: Number,
    },
    customerServiceProp: {
        type: Object,
    },
});

const emit = defineEmits(["serviceSaved"]);

const billingTypes = [
    { label: "Recurring", value: "recurring" },
    { label: "One time", value: "one_time" },
];
const intervalUnits = [
    { label: "Month(s)", value: "month" },
    { label: "Year(s)", value: "year" },
];
const statuses = [
    { label: "Active", value: "active" },
    { label: "Paused", value: "paused" },
    { label: "Cancelled", value: "cancelled" },
    { label: "Completed", value: "completed" },
];

const service = props.customerServiceProp;
const newRecord = ref({
    customerId: props.customerIdProp,
    service: service?.service ?? null,
    description: service?.description ?? null,
    billingType: service?.billingType ?? "recurring",
    intervalUnit: service?.intervalUnit ?? "month",
    intervalCount: service?.intervalCount ?? 1,
    unitPrice: service ? Number(service.unitPrice) : null,
    quantity: service ? Number(service.quantity) : 1,
    currency: service?.currency ?? null,
    startDate: service?.startDate ?? toLocaleDate(new Date()),
    endDate: service?.endDate ?? null,
    status: service?.status ?? "active",
    nextBillingDate: service?.nextBillingDate ?? null,
});
const request = ref();

const isResuming = computed(
    () =>
        service?.status === "paused" &&
        newRecord.value.status === "active" &&
        newRecord.value.nextBillingDate &&
        newRecord.value.nextBillingDate < toLocaleDate(new Date()),
);

const payload = () => {
    const data = { ...newRecord.value };
    if (data.billingType !== "recurring") {
        data.intervalUnit = null;
        data.intervalCount = null;
    }
    // send "" to clear the date on the backend
    if (props.customerServiceProp) {
        data.nextBillingDate = data.nextBillingDate ?? "";
    }
    return data;
};

const submit = () => {
    if (props.customerServiceProp) {
        request.value = useCustomAxios("update_customer_service", {
            id: props.customerServiceProp.id,
            ...payload(),
        });
    } else {
        request.value = useCustomAxios("add_customer_service", payload());
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("serviceSaved", request.value?.data?.id);
        }
    },
);
</script>
