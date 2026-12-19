<template>
    <form @submit.prevent="submit">
        <div class="mb-4">
            <label class="mb-2 block">Amount</label>
            <InputNumber fluid v-model="newRecord.amount" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Date</label>
            <PrimeDatePicker fluid v-model="newRecord.date" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Currency</label>
            <ListsCurrenciesList v-model="newRecord.currency" />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Description</label>
            <Textarea fluid v-model="newRecord.description" />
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
    // getRequiredData();
    if (props.customerPaymentProp) {
        newRecord.value.amount = props.customerPaymentProp.amount;
        newRecord.value.date = props.customerPaymentProp.date;
        newRecord.value.description = props.customerPaymentProp.description;
        newRecord.value.currency = props.customerPaymentProp.currency;
    }
});

const props = defineProps({
    customerIdProp: {
        type: Number,
    },
    customerPaymentProp: {
        type: Object,
    },
});

const toast = useToast();
const emit = defineEmits(["paymentSaved"]);
const requiredData = ref();
const newRecord = ref({
    customerId: props.customerIdProp,
    amount: null,
    date: toLocaleDate(new Date()),
    description: null,
    currency: null,
});
const request = ref();

const getRequiredData = () => {
    requiredData.value = useCustomAxios("get_new_customer_payment_data");
};

const submit = () => {
    if (props.customerPaymentProp) {
        updateRecord();
    } else {
        addRecord();
    }
};

const addRecord = () => {
    request.value = useCustomAxios("add_customer_payment", newRecord.value);
};

const updateRecord = () => {
    request.value = useCustomAxios("update_customer_payment", {
        id: props.customerPaymentProp.id,
        ...newRecord.value,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("paymentSaved", request.value?.data?.id);
        }
    },
);
</script>
