<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Customer Payments
                </div>
                <div>
                    <!-- <Button
                        severity="secondary"
                        icon="pi pi-plus"
                        label="New Payment"
                        @click="isNewRecordDialogVisible = true"
                    /> -->
                </div>
            </div>
            <Divider />
        </template>
        <!-- <template #subtitle>
            <p class="mb-8">Manage your customers.</p>
        </template> -->
        <template #content>
            <div class="mb-4">
                <FiltersCustomerPaymentsFilter
                    @getRecords="getRecords"
                    v-model:params="requestParams"
                />
            </div>
            <div class="mb-4">
                <UiNewDataTable
                    :columns="[
                        {
                            label: 'Customer Name',
                            nameInDB: 'customerName',
                        },
                        {
                            label: 'Amount',
                            nameInDB: 'amount',
                        },
                        {
                            label: 'Currency',
                            nameInDB: 'currency',
                        },
                        {
                            label: 'Date',
                            nameInDB: 'date',
                        },
                        {
                            label: 'Description',
                            nameInDB: 'description',
                        },
                    ]"
                    :isLoading="records?.isLoading"
                    :isFinished="records?.isFinished"
                    :records="records?.data?.items || []"
                    v-model:params="requestParams"
                    @getRecords="getRecords"
                >
                    <tr
                        class="cursor-pointer"
                        v-for="record in records?.data?.items"
                        @click="
                            viewRecord(
                                '/customer-payments/view',
                                'customerPaymentId',
                                record?.id,
                            )
                        "
                    >
                        <td>{{ record?.customerName }}</td>
                        <td>{{ record?.amount }}</td>
                        <td>{{ record?.currency }}</td>
                        <td>{{ record?.date }}</td>
                        <td>{{ record?.description }}</td>
                    </tr>
                </UiNewDataTable>
            </div>
            <Paginator
                :rows="records?.data?.meta?.perPage"
                :totalRecords="records?.data?.meta?.totalCount"
                :pageLinkSize="3"
                :template="{
                    '640px':
                        'PrevPageLink PageLinks NextPageLink JumpToPageDropdown',
                    default:
                        'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink JumpToPageDropdown',
                }"
                @page="(e) => pageChanged(e)"
            ></Paginator>
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewRecordDialogVisible"
        dismissableMask
        modal
        header="New Payment"
        :style="{ width: '36rem' }"
    >
        <FormsCustomerPaymentForm @paymentSaved="paymentSaved" />
    </Dialog>
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const isNewRecordDialogVisible = ref();
const records = ref();
const requestParams = ref({
    page: 1,
});

const getRecords = () => {
    records.value = useCustomAxios(
        "get_customer_payments",
        requestParams.value,
        records.value?.data,
    );
};

const paymentSaved = () => {
    getRecords();
    isNewRecordDialogVisible.value = false;
};

const pageChanged = (event) => {
    if (requestParams.value.page != event.page + 1) {
        requestParams.value.page = event.page + 1;
        getRecords();
    }
};
</script>
