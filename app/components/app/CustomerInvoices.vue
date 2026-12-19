<template>
    <Card>
        <template #title>
            <div class="flex items-center justify-between gap-4">
                <div>Invoices</div>
                <div class="flex items-center gap-2">
                    <Button
                        size="small"
                        variant="outlined"
                        severity="secondary"
                        icon="pi pi-sync"
                        label="Bill Services"
                        @click="isGenerateDialogVisible = true"
                    />
                    <Button
                        size="small"
                        variant="outlined"
                        severity="secondary"
                        icon="pi pi-plus"
                        label="New Invoice"
                        @click="isNewRecordDialogVisible = true"
                    />
                </div>
            </div>
            <Divider class="my-2" />
        </template>
        <template #content>
            <div v-if="totalDue.length" class="mb-4 flex flex-wrap gap-2">
                <Tag
                    v-for="due in totalDue"
                    severity="warn"
                    :value="`Balance due: ${formatMoney(due.balance, due.currency)}`"
                />
            </div>
            <UiNewDataTable
                :columns="[
                    { label: 'Number' },
                    { label: 'Issue Date' },
                    { label: 'Due Date' },
                    { label: 'Total' },
                    { label: 'Balance' },
                    { label: 'Status' },
                ]"
                :isLoading="false"
                :isFinished="true"
                :records="invoicesProp"
            >
                <tr
                    class="cursor-pointer"
                    v-for="record in invoicesProp"
                    @click="viewRecord('/invoices/view', 'invoiceId', record?.id)"
                >
                    <td class="whitespace-nowrap">
                        {{ record?.number || `Draft #${record?.id}` }}
                    </td>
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
        </template>
    </Card>

    <Dialog
        v-model:visible="isNewRecordDialogVisible"
        dismissableMask
        modal
        header="New Invoice"
        :style="{ width: '72rem' }"
    >
        <FormsInvoiceForm
            :customerIdProp="customerIdProp"
            @invoiceSaved="invoiceSaved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isGenerateDialogVisible"
        dismissableMask
        modal
        header="Bill Services"
        :style="{ width: '56rem' }"
    >
        <FormsGenerateServiceInvoicesForm
            :customerIdProp="customerIdProp"
            @invoicesGenerated="invoicesGenerated"
        />
    </Dialog>
</template>

<script setup>
const props = defineProps({
    customerIdProp: {
        type: Number,
        required: true,
    },
    invoicesProp: {
        type: Array,
        required: true,
    },
});
const emit = defineEmits(["changed"]);
const isNewRecordDialogVisible = ref(false);
const isGenerateDialogVisible = ref(false);

// balance of issued invoices, per currency
const totalDue = computed(() => {
    const byCurrency = {};
    for (const invoice of props.invoicesProp) {
        if (invoice.status === "issued" && Number(invoice.balance) > 0) {
            byCurrency[invoice.currency] =
                Math.round(((byCurrency[invoice.currency] || 0) + Number(invoice.balance)) * 100) / 100;
        }
    }
    return Object.entries(byCurrency).map(([currency, balance]) => ({ currency, balance }));
});

const invoiceSaved = (invoiceId) => {
    isNewRecordDialogVisible.value = false;
    viewRecord("/invoices/view", "invoiceId", invoiceId);
};

const invoicesGenerated = (invoices) => {
    isGenerateDialogVisible.value = false;
    if (invoices.length === 1) {
        viewRecord("/invoices/view", "invoiceId", invoices[0].id);
    } else {
        emit("changed");
    }
};
</script>
