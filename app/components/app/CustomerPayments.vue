<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between gap-4">
                <div>Customer Payments</div>
                <div class="flex items-center gap-2">
                    <Button
                        size="small"
                        variant="outlined"
                        severity="secondary"
                        icon="pi pi-plus"
                        label="Add New Payment"
                        @click="isNewRecordDialogVisible = true"
                    />
                </div>
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <UiNewDataTable
                :columns="[
                    {
                        label: 'Amount',
                        nameInDB: 'amount',
                    },
                    {
                        label: 'Date',
                        nameInDB: 'date',
                    },
                    {
                        label: 'Description',
                        nameInDB: 'description',
                    },
                    {
                        label: 'Currency',
                        nameInDB: 'currency',
                    },
                    { label: 'Unapplied' },
                    {},
                ]"
                :isLoading="false"
                :isFinished="true"
                :records="customerPayments?.data?.items || []"
                v-model:params="requestParams"
                @getRecords="getRecords"
            >
                <tr
                    class="cursor-pointer"
                    v-for="record in customerPayments?.data?.items || []"
                    @click="
                        viewRecord(
                            '/customer-payments/view',
                            'customerPaymentId',
                            record?.id,
                        )
                    "
                >
                    <td>{{ record?.amount }}</td>
                    <td>{{ record?.date }}</td>
                    <td>{{ record?.description }}</td>
                    <td>{{ record?.currency }}</td>
                    <td>{{ formatMoney(record?.unallocatedAmount) }}</td>
                    <td>
                        <Button
                            size="small"
                            variant="outlined"
                            severity="danger"
                            icon="pi pi-trash"
                            @click.stop="
                                deleteConfirmDialog.deleteRecord(
                                    'deleteCustomerPayment',
                                    {
                                        id: record?.id,
                                        title:
                                            record?.description +
                                            ' - ' +
                                            record?.amount +
                                            ' ' +
                                            record?.currency,
                                    },
                                )
                            "
                        />
                    </td>
                </tr>
            </UiNewDataTable>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewRecordDialogVisible"
        dismissableMask
        modal
        header="Add New Payment"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPaymentForm
            :customerIdProp="customerIdProp"
            @paymentSaved="paymentSaved"
        />
    </Dialog>

    <PrimeDeleteConfirmDialog
        group="deleteCustomerPayment"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />
</template>

<script setup>
onBeforeMount(() => {
    if (props.customerPaymentsProp.length > 0) {
        customerPayments.value = {
            data: { items: props.customerPaymentsProp },
        };
    }
});

const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    customerPaymentsProp: {
        type: Array,
        required: true,
    },
});
const requestParams = ref({});
const customerPayments = ref();
const isNewRecordDialogVisible = ref(false);
const isEditRecordDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const getRecords = () => {
    customerPayments.value = useCustomAxios(
        "get_one_customer_payments",
        { customerId: props.customerIdProp, ...requestParams.value },
        customerPayments.value?.data,
    );
};

const paymentSaved = () => {
    isNewRecordDialogVisible.value = false;
    getRecords();
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_payment", {
        id: params.id,
    }).then(() => {
        getRecords();
    });
};

watch(
    () => props.customerPaymentsProp,
    () => {
        if (props.customerPaymentsProp.length > 0) {
            customerPayments.value = {
                data: { items: props.customerPaymentsProp },
            };
        }
    },
);
</script>
