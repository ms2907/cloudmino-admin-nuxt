<template>
    <div v-if="isAddingPayment">
        <div class="mb-4 flex items-center gap-2">
            <Button
                size="small"
                variant="text"
                severity="secondary"
                icon="pi pi-arrow-left"
                label="Back"
                @click="isAddingPayment = false"
            />
            <span class="font-semibold">Record a new payment</span>
        </div>
        <FormsCustomerPaymentForm
            :customerIdProp="invoiceProp.customerId"
            @paymentSaved="paymentRecorded"
        />
    </div>
    <form v-else @submit.prevent="submit">
        <UiRequestErrors :request="request" />
        <div class="mb-4 text-sm text-slate-500">
            Balance due:
            <span class="font-semibold text-slate-900">
                {{ formatMoney(invoiceProp.balance, invoiceProp.currency) }}
            </span>
        </div>
        <div class="mb-4">
            <div class="mb-2 flex items-center justify-between">
                <label>Payment</label>
                <Button
                    size="small"
                    variant="text"
                    icon="pi pi-plus"
                    label="Record new payment"
                    @click="isAddingPayment = true"
                />
            </div>
            <Select
                fluid
                :options="paymentOptions"
                optionLabel="label"
                optionValue="id"
                :loading="payments?.isLoading"
                placeholder="Choose a payment"
                emptyMessage="No unapplied payments in this currency"
                v-model="newRecord.customerPaymentId"
                @update:modelValue="paymentChanged"
            />
        </div>
        <div class="mb-4">
            <label class="mb-2 block">Amount to apply</label>
            <InputNumber
                fluid
                :minFractionDigits="2"
                :maxFractionDigits="2"
                :min="0"
                v-model="newRecord.amount"
            />
        </div>
        <div>
            <Button
                type="submit"
                label="Apply Payment"
                icon="pi pi-check"
                :disabled="!newRecord.customerPaymentId"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
const props = defineProps({
    // an invoice from get_invoice
    invoiceProp: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(["paymentApplied"]);
const newRecord = ref({ customerPaymentId: null, amount: null });
const request = ref();
const payments = ref();
const isAddingPayment = ref(false);

const getPayments = () => {
    payments.value = useCustomAxios(
        "get_one_customer_payments",
        { customerId: props.invoiceProp.customerId, perPage: 200, sort: ["-date"] },
        null,
        false,
    );
};
getPayments();

const availablePayments = computed(() =>
    (payments.value?.data?.items || []).filter(
        (payment) =>
            payment.currency === props.invoiceProp.currency &&
            Number(payment.unallocatedAmount) > 0,
    ),
);

const paymentOptions = computed(() =>
    availablePayments.value.map((payment) => ({
        id: payment.id,
        label: `${payment.date} · ${formatMoney(payment.unallocatedAmount, payment.currency)} unapplied${payment.description ? " · " + payment.description : ""}`,
    })),
);

const paymentChanged = () => {
    const payment = availablePayments.value.find(
        (p) => p.id === newRecord.value.customerPaymentId,
    );
    newRecord.value.amount = payment
        ? Math.min(Number(payment.unallocatedAmount), Number(props.invoiceProp.balance))
        : null;
};

const paymentRecorded = (paymentId) => {
    isAddingPayment.value = false;
    getPayments();
    // select the new payment once the list is back
    const stop = watch(
        () => payments.value?.isFinished,
        (isFinished) => {
            if (isFinished) {
                newRecord.value.customerPaymentId = paymentId;
                paymentChanged();
                stop();
            }
        },
    );
};

const submit = () => {
    request.value = useCustomAxios("add_invoice_payment", {
        invoiceId: props.invoiceProp.id,
        customerPaymentId: newRecord.value.customerPaymentId,
        amount: newRecord.value.amount,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("paymentApplied");
        }
    },
);
</script>
