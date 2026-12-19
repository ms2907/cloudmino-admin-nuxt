<template>
    <Skeleton v-if="record?.isLoading && !record?.data" class="h-96!" />
    <div v-else>
        <Card class="mb-8">
            <template #title>
                <div class="flex items-center justify-between gap-4">
                    <div>Customer Payment</div>
                    <div class="flex items-center gap-2">
                        <Button
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-pencil"
                            label="Edit"
                            @click="isEditRecordDialogVisible = true"
                        />
                        <Button
                            size="small"
                            variant="outlined"
                            severity="danger"
                            icon="pi pi-trash"
                            label="Delete"
                            @click="
                                deleteConfirmDialog.deleteRecord(
                                    'deleteCustomerPayment',
                                    {
                                        id: record?.data?.id,
                                        title:
                                            record?.data?.customerName +
                                            ' - ' +
                                            record?.data?.amount,
                                    },
                                )
                            "
                        />
                    </div>
                </div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <div class="grid sm:grid-cols-2 gap-4">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Customer Name</div>
                        <div class="col-span-2">
                            {{ record?.data?.customerName }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Amount</div>
                        <div class="col-span-2">
                            {{ record?.data?.amount }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Currency</div>
                        <div class="col-span-2">
                            {{ record?.data?.currency }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Date</div>
                        <div class="col-span-2">
                            {{ record?.data?.date }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Description</div>
                        <div class="col-span-2">
                            {{ record?.data?.description }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Unapplied</div>
                        <div class="col-span-2">
                            {{
                                formatMoney(
                                    record?.data?.unallocatedAmount,
                                    record?.data?.currency,
                                )
                            }}
                        </div>
                    </div>
                </div>
            </template>
        </Card>

        <Card>
            <template #title>
                <div>Applied to Invoices</div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <table>
                    <thead>
                        <tr>
                            <th>Invoice</th>
                            <th>Issue Date</th>
                            <th class="!text-end">Invoice Total</th>
                            <th class="!text-end">Applied</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="!record?.data?.allocations?.length">
                            <td colspan="4" class="text-center py-4">
                                Not applied to any invoice yet. Apply it from
                                an invoice page.
                            </td>
                        </tr>
                        <tr
                            v-for="allocation in record?.data?.allocations"
                            class="cursor-pointer"
                            @click="
                                viewRecord(
                                    '/invoices/view',
                                    'invoiceId',
                                    allocation.invoiceId,
                                )
                            "
                        >
                            <td>{{ allocation.invoiceNumber }}</td>
                            <td class="date">{{ allocation.invoiceIssueDate }}</td>
                            <td class="text-end">
                                {{ formatMoney(allocation.invoiceTotal) }}
                            </td>
                            <td class="text-end">
                                {{
                                    formatMoney(
                                        allocation.amount,
                                        record?.data?.currency,
                                    )
                                }}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </Card>

        <!-- <AppCustomerPayments
            :customerIdProp="record?.data?.id"
            :customerPaymentsProp="record?.data?.payments || []"
        /> -->
    </div>

    <Dialog
        v-model:visible="isEditRecordDialogVisible"
        dismissableMask
        modal
        header="Edit Customer Payment"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPaymentForm
            :customerPaymentProp="record?.data"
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
    if (!recordId?.value) {
        return navigateTo("/customer-payments");
    }
    getRecord();
});

const recordId = useState("customerPaymentId");
const record = ref();
const isEditRecordDialogVisible = ref(false);
const deleteConfirmDialog = ref();

const getRecord = () => {
    record.value = useCustomAxios(
        "get_customer_payment",
        { id: recordId.value },
        record.value?.data,
    );
};

const paymentSaved = () => {
    isEditRecordDialogVisible.value = false;
    getRecord();
};

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_customer_payment", {
        id: params.id,
    }).then(() => {
        navigateTo("/customer-payments");
    });
};
</script>
