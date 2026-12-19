<template>
    <Skeleton v-if="record?.isLoading && !record?.data" class="h-96!" />
    <div v-else-if="invoice">
        <Card class="mb-8">
            <template #title>
                <div class="flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-3">
                        <span>{{ invoice.number || `Draft Invoice #${invoice.id}` }}</span>
                        <UiInvoiceStatusTag
                            :status="invoice.status"
                            :balance="invoice.balance"
                            :amountPaid="invoice.amountPaid"
                            :dueDate="invoice.dueDate"
                        />
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <Button
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-print"
                            label="Print"
                            @click="openPrintDialog"
                        />
                        <template v-if="invoice.status === 'draft'">
                            <Button
                                size="small"
                                icon="pi pi-send"
                                label="Issue"
                                @click="confirmIssue"
                            />
                            <Button
                                size="small"
                                variant="outlined"
                                severity="secondary"
                                icon="pi pi-pencil"
                                label="Edit"
                                @click="isEditDialogVisible = true"
                            />
                            <Button
                                size="small"
                                variant="outlined"
                                severity="danger"
                                icon="pi pi-trash"
                                label="Delete"
                                @click="
                                    deleteConfirmDialog.deleteRecord(
                                        'deleteInvoice',
                                        {
                                            id: invoice.id,
                                            title: `Draft #${invoice.id} - ${invoice.customerName}`,
                                        },
                                    )
                                "
                            />
                        </template>
                        <template v-else-if="invoice.status === 'issued'">
                            <Button
                                v-if="Number(invoice.balance) > 0"
                                size="small"
                                icon="pi pi-wallet"
                                label="Apply Payment"
                                @click="isPaymentDialogVisible = true"
                            />
                            <Button
                                size="small"
                                variant="outlined"
                                severity="danger"
                                icon="pi pi-ban"
                                label="Void"
                                @click="isVoidDialogVisible = true"
                            />
                        </template>
                    </div>
                </div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <Message
                    v-if="invoice.status === 'void'"
                    severity="secondary"
                    class="mb-4"
                    :closable="false"
                >
                    Voided on {{ unixToDate(invoice.voidedAt) }}:
                    {{ invoice.voidReason }}
                </Message>

                <div class="grid sm:grid-cols-2 gap-4 mb-6">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Customer</div>
                        <div class="col-span-2">
                            <div>
                                {{ invoice.billingName || invoice.customerName }}
                                <UiViewLink
                                    path="/customers/view"
                                    variable="customerId"
                                    :recordId="invoice.customerId"
                                />
                            </div>
                            <div
                                v-if="billingAddress"
                                class="text-sm text-slate-500"
                            >
                                {{ billingAddress }}
                            </div>
                            <div
                                v-if="invoice.billingTaxNumber"
                                class="text-sm text-slate-500"
                            >
                                Tax No. {{ invoice.billingTaxNumber }}
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2 content-start">
                        <div class="font-semibold">Issue Date</div>
                        <div class="col-span-2 date">{{ invoice.issueDate }}</div>
                        <div class="font-semibold">Due Date</div>
                        <div class="col-span-2 date">{{ invoice.dueDate }}</div>
                        <div class="font-semibold">Currency</div>
                        <div class="col-span-2">{{ invoice.currency }}</div>
                    </div>
                </div>

                <div class="overflow-auto mb-6">
                    <table>
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Period</th>
                                <th class="!text-end">Qty</th>
                                <th class="!text-end">Unit Price</th>
                                <th class="!text-end">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="item in invoice.items">
                                <td>{{ item.description }}</td>
                                <td class="date">
                                    <template v-if="item.periodStart">
                                        {{ item.periodStart }} → {{ item.periodEnd }}
                                    </template>
                                </td>
                                <td class="text-end">{{ Number(item.quantity) }}</td>
                                <td class="text-end">{{ formatMoney(item.unitPrice) }}</td>
                                <td class="text-end">{{ formatMoney(item.amount) }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="grid sm:grid-cols-2 gap-8">
                    <div>
                        <template v-if="invoice.notes">
                            <div class="font-semibold mb-1">Notes</div>
                            <pre class="text-sm">{{ invoice.notes }}</pre>
                        </template>
                    </div>
                    <div class="grid grid-cols-2 gap-2 content-start">
                        <div class="text-slate-500">Subtotal</div>
                        <div class="text-end">{{ formatMoney(invoice.subtotal) }}</div>
                        <template v-if="Number(invoice.discountAmount) > 0">
                            <div class="text-slate-500">
                                Discount<template v-if="invoice.discountType === 'percent'">
                                    ({{ Number(invoice.discountValue) }}%)</template>
                            </div>
                            <div class="text-end">-{{ formatMoney(invoice.discountAmount) }}</div>
                        </template>
                        <div class="text-slate-500">
                            Tax ({{ Number(invoice.taxRate) }}%)
                        </div>
                        <div class="text-end">{{ formatMoney(invoice.taxAmount) }}</div>
                        <div class="font-semibold">Total</div>
                        <div class="text-end font-semibold">
                            {{ formatMoney(invoice.total, invoice.currency) }}
                        </div>
                        <template v-if="invoice.status === 'issued'">
                            <div class="text-slate-500">Paid</div>
                            <div class="text-end">{{ formatMoney(invoice.amountPaid) }}</div>
                            <div class="font-semibold">Balance Due</div>
                            <div class="text-end font-semibold">
                                {{ formatMoney(invoice.balance, invoice.currency) }}
                            </div>
                        </template>
                    </div>
                </div>
            </template>
        </Card>

        <Card v-if="invoice.status !== 'draft'">
            <template #title>
                <div>Payments</div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th class="!text-end">Applied</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-if="!invoice.payments?.length">
                            <td colspan="4" class="text-center py-4">
                                No payments applied yet
                            </td>
                        </tr>
                        <tr
                            v-for="payment in invoice.payments"
                            class="cursor-pointer"
                            @click="
                                viewRecord(
                                    '/customer-payments/view',
                                    'customerPaymentId',
                                    payment.customerPaymentId,
                                )
                            "
                        >
                            <td class="date">{{ payment.date }}</td>
                            <td>{{ payment.description }}</td>
                            <td class="text-end">
                                {{ formatMoney(payment.amount, invoice.currency) }}
                            </td>
                            <td class="text-end">
                                <Button
                                    size="small"
                                    variant="outlined"
                                    severity="danger"
                                    icon="pi pi-times"
                                    v-tooltip.left="'Remove from invoice'"
                                    @click.stop="
                                        removePaymentConfirmDialog.deleteRecord(
                                            'removeInvoicePayment',
                                            {
                                                id: payment.id,
                                                title: `${payment.date} - ${formatMoney(payment.amount, invoice.currency)}`,
                                            },
                                        )
                                    "
                                />
                            </td>
                        </tr>
                    </tbody>
                </table>
            </template>
        </Card>
    </div>

    <Dialog
        v-model:visible="isEditDialogVisible"
        dismissableMask
        modal
        header="Edit Draft Invoice"
        :style="{ width: '72rem' }"
    >
        <FormsInvoiceForm :invoiceProp="invoice" @invoiceSaved="invoiceChanged" />
    </Dialog>

    <Dialog
        v-model:visible="isPaymentDialogVisible"
        dismissableMask
        modal
        header="Apply Payment"
        :style="{ width: '36rem' }"
    >
        <FormsInvoicePaymentForm
            :invoiceProp="invoice"
            @paymentApplied="invoiceChanged"
        />
    </Dialog>

    <Dialog
        v-model:visible="isVoidDialogVisible"
        dismissableMask
        modal
        header="Void Invoice"
        :style="{ width: '36rem' }"
    >
        <FormsVoidInvoiceForm
            :invoiceIdProp="invoice?.id"
            @invoiceVoided="invoiceChanged"
        />
    </Dialog>

    <Dialog
        v-model:visible="isPrintDialogVisible"
        dismissableMask
        modal
        header="Print Invoice"
        :style="{ width: '24rem' }"
    >
        <div class="font-semibold mb-2">Company Profile</div>
        <PrimeSelect
            optionValueProp="id"
            optionLabelProp="name"
            :optionsProp="companyProfiles?.data?.companyProfiles ?? []"
            :isLoadingProp="companyProfiles?.isLoading"
            v-model:optionValue="printCompanyProfileId"
            class="mb-4"
        />
        <div class="font-semibold mb-2">Language</div>
        <SelectButton
            v-model="printLanguage"
            :options="printLanguages"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
            class="mb-6"
        />
        <div class="flex justify-end gap-2">
            <Button
                label="Cancel"
                severity="secondary"
                variant="outlined"
                @click="isPrintDialogVisible = false"
            />
            <Button
                icon="pi pi-print"
                label="Print"
                :loading="printRequest?.isLoading"
                :disabled="printRequest?.isLoading || !printCompanyProfileId"
                @click="printInvoice"
            />
        </div>
    </Dialog>

    <ConfirmDialog group="issueInvoice" />

    <PrimeDeleteConfirmDialog
        group="deleteInvoice"
        ref="deleteConfirmDialog"
        @deleteRecordConfirmed="deleteRecordConfirmed"
    />

    <PrimeDeleteConfirmDialog
        group="removeInvoicePayment"
        ref="removePaymentConfirmDialog"
        header="Remove Payment"
        message="This payment will be removed from the invoice. The payment itself is kept."
        @deleteRecordConfirmed="removePaymentConfirmed"
    />
</template>

<script setup>
onBeforeMount(() => {
    if (!recordId?.value) {
        return navigateTo("/invoices");
    }
    getRecord();
});

const recordId = useState("invoiceId");
const record = ref();
const invoice = computed(() => record.value?.data);
const isEditDialogVisible = ref(false);
const isPaymentDialogVisible = ref(false);
const isVoidDialogVisible = ref(false);
const deleteConfirmDialog = ref();
const removePaymentConfirmDialog = ref();
const confirm = useConfirm();

const billingAddress = computed(() =>
    [invoice.value?.billingAddress, invoice.value?.billingCity, invoice.value?.billingCountry]
        .filter(Boolean)
        .join(", "),
);

const unixToDate = (timestamp) =>
    timestamp ? toLocaleDate(new Date(timestamp * 1000)) : "";

const getRecord = () => {
    record.value = useCustomAxios(
        "get_invoice",
        { id: recordId.value },
        record.value?.data,
    );
};

const invoiceChanged = () => {
    isEditDialogVisible.value = false;
    isPaymentDialogVisible.value = false;
    isVoidDialogVisible.value = false;
    getRecord();
};

const confirmIssue = () => {
    confirm.require({
        group: "issueInvoice",
        header: "Issue Invoice",
        message: `Issue this invoice for ${formatMoney(invoice.value.total, invoice.value.currency)}? It gets its number and can no longer be edited, only voided.`,
        rejectProps: { label: "Cancel", severity: "secondary", outlined: true },
        acceptProps: { label: "Issue" },
        accept: () => {
            useCustomAxios("issue_invoice", { id: invoice.value.id }).then(() => {
                getRecord();
            });
        },
    });
};

const isPrintDialogVisible = ref(false);
const printRequest = ref();
const printLanguages = [
    { label: "English", value: "en" },
    { label: "العربية", value: "ar" },
];
const printLanguage = ref("en");
const printCompanyProfileId = ref(null);
const companyProfiles = ref();

const openPrintDialog = () => {
    // Loaded the first time only: the choices stay for the next prints of this page
    if (!companyProfiles.value?.data) {
        companyProfiles.value = useCustomAxios("get_print_invoice_options", {});
    }
    isPrintDialogVisible.value = true;
};

// Waits for the PDF to be ready, then opens it in a new tab
const printInvoice = () => {
    printRequest.value = usePdfAxios("print_invoice", {
        id: invoice.value.id,
        companyProfileId: printCompanyProfileId.value,
        language: printLanguage.value,
    });
};

watch(
    () => printRequest.value?.isFinished,
    () => {
        if (printRequest.value?.isFinished && !printRequest.value?.error) {
            isPrintDialogVisible.value = false;
            openPdf(printRequest.value.data);
        }
    },
);

const deleteRecordConfirmed = (params) => {
    useCustomAxios("delete_invoice", { id: params.id }).then(() => {
        navigateTo("/invoices");
    });
};

const removePaymentConfirmed = (params) => {
    useCustomAxios("delete_invoice_payment", { id: params.id }).then(() => {
        getRecord();
    });
};
</script>
