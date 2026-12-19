<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Invoices
                </div>
                <div>
                    <Button
                        severity="secondary"
                        icon="pi pi-sync"
                        label="Bill Services"
                        @click="isGenerateDialogVisible = true"
                    />
                </div>
            </div>
            <Divider />
        </template>
        <template #content>
            <div class="mb-4">
                <FiltersInvoicesFilter
                    @getRecords="getRecords"
                    v-model:params="requestParams"
                />
            </div>
            <div class="mb-4">
                <UiNewDataTable
                    :columns="[
                        { label: 'Number', nameInDB: 'number' },
                        { label: 'Customer', nameInDB: 'customerName' },
                        { label: 'Issue Date', nameInDB: 'issueDate' },
                        { label: 'Due Date', nameInDB: 'dueDate' },
                        { label: 'Total', nameInDB: 'total' },
                        { label: 'Balance', nameInDB: 'balance' },
                        { label: 'Status' },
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
                        @click="viewRecord('/invoices/view', 'invoiceId', record?.id)"
                    >
                        <td class="whitespace-nowrap">
                            {{ record?.number || `Draft #${record?.id}` }}
                        </td>
                        <td>{{ record?.customerName }}</td>
                        <td class="date">{{ record?.issueDate }}</td>
                        <td class="date">{{ record?.dueDate }}</td>
                        <td class="whitespace-nowrap">
                            {{ formatMoney(record?.total, record?.currency) }}
                        </td>
                        <td class="whitespace-nowrap">
                            <template v-if="record?.status === 'issued'">
                                {{ formatMoney(record?.balance, record?.currency) }}
                            </template>
                        </td>
                        <td>
                            <UiInvoiceStatusTag
                                :status="record?.status"
                                :balance="record?.balance"
                                :amountPaid="record?.amountPaid"
                                :dueDate="record?.dueDate"
                            />
                        </td>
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
        v-model:visible="isGenerateDialogVisible"
        dismissableMask
        modal
        header="Bill Services"
        :style="{ width: '56rem' }"
    >
        <FormsGenerateServiceInvoicesForm
            @invoicesGenerated="invoicesGenerated"
        />
    </Dialog>
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const isGenerateDialogVisible = ref(false);
const records = ref();
const requestParams = ref({
    page: 1,
});

const getRecords = () => {
    records.value = useCustomAxios(
        "get_invoices",
        requestParams.value,
        records.value?.data,
    );
};

const invoicesGenerated = () => {
    isGenerateDialogVisible.value = false;
    requestParams.value.status = "draft";
    requestParams.value.page = 1;
    getRecords();
};

const pageChanged = (event) => {
    if (requestParams.value.page != event.page + 1) {
        requestParams.value.page = event.page + 1;
        getRecords();
    }
};
</script>
