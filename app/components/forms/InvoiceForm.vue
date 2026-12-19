<template>
    <form @submit.prevent="submit">
        <UiRequestErrors :request="request" />

        <div class="mb-4 grid sm:grid-cols-4 gap-4">
            <div>
                <label class="mb-2 block">Currency</label>
                <ListsCurrenciesList v-model="newRecord.currency" />
            </div>
            <div>
                <label class="mb-2 block">Issue Date</label>
                <PrimeDatePicker v-model="newRecord.issueDate" />
            </div>
            <div>
                <label class="mb-2 block">Due Date</label>
                <PrimeDatePicker
                    :minDate="newRecord.issueDate"
                    v-model="newRecord.dueDate"
                />
            </div>
            <div>
                <label class="mb-2 block">Tax Rate (%)</label>
                <InputNumber
                    fluid
                    :min="0"
                    :max="100"
                    :maxFractionDigits="2"
                    v-model="newRecord.taxRate"
                />
            </div>
        </div>

        <div class="mb-2 flex items-center justify-between">
            <label class="font-semibold">Items</label>
            <Button
                size="small"
                variant="outlined"
                severity="secondary"
                icon="pi pi-plus"
                label="Add Item"
                @click="addItem()"
            />
        </div>
        <div class="mb-4 overflow-auto">
            <table class="text-sm">
                <thead>
                    <tr>
                        <th class="min-w-48">Service</th>
                        <th class="min-w-48">Description</th>
                        <th class="w-24">Qty</th>
                        <th class="w-32">Unit Price</th>
                        <th class="min-w-36">Period Start</th>
                        <th class="min-w-36">Period End</th>
                        <th class="!text-end">Amount</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(item, index) in newRecord.items" :key="item.key">
                        <td>
                            <Select
                                fluid
                                showClear
                                placeholder="Ad-hoc item"
                                :options="serviceOptions"
                                optionLabel="label"
                                optionValue="id"
                                :loading="services?.isLoading"
                                v-model="item.customerServiceId"
                                @update:modelValue="serviceChanged(item)"
                            />
                        </td>
                        <td>
                            <InputText fluid v-model="item.description" />
                        </td>
                        <td>
                            <InputNumber
                                fluid
                                :maxFractionDigits="2"
                                v-model="item.quantity"
                            />
                        </td>
                        <td>
                            <InputNumber
                                fluid
                                :minFractionDigits="2"
                                :maxFractionDigits="2"
                                v-model="item.unitPrice"
                            />
                        </td>
                        <td>
                            <PrimeDatePicker
                                v-model="item.periodStart"
                                @update:modelValue="periodStartChanged(item)"
                            />
                        </td>
                        <td>
                            <PrimeDatePicker
                                :minDate="item.periodStart"
                                v-model="item.periodEnd"
                            />
                        </td>
                        <td class="text-end whitespace-nowrap">
                            {{ formatMoney(lineAmount(item.quantity, item.unitPrice)) }}
                        </td>
                        <td>
                            <Button
                                size="small"
                                variant="text"
                                severity="danger"
                                icon="pi pi-times"
                                :disabled="newRecord.items.length == 1"
                                @click="newRecord.items.splice(index, 1)"
                            />
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="mb-4 grid sm:grid-cols-2 gap-4">
            <div>
                <label class="mb-2 block">Notes</label>
                <Textarea fluid autoResize rows="3" v-model="newRecord.notes" />
            </div>
            <div class="grid grid-cols-2 gap-2 content-start sm:ps-8">
                <div class="text-slate-500">Subtotal</div>
                <div class="text-end">{{ formatMoney(totals.subtotal) }}</div>
                <div class="text-slate-500 flex items-center gap-2">
                    Discount
                    <Select
                        size="small"
                        :options="discountTypeOptions"
                        optionLabel="label"
                        optionValue="value"
                        v-model="newRecord.discountType"
                    />
                </div>
                <div class="flex items-center justify-end gap-2">
                    <InputNumber
                        size="small"
                        inputClass="w-24 text-end"
                        :min="0"
                        :max="newRecord.discountType === 'percent' ? 100 : undefined"
                        :minFractionDigits="newRecord.discountType === 'percent' ? 0 : 2"
                        :maxFractionDigits="2"
                        v-model="newRecord.discountValue"
                    />
                    <span v-if="totals.discount" class="whitespace-nowrap">
                        -{{ formatMoney(totals.discount) }}
                    </span>
                </div>
                <div class="text-slate-500">
                    Tax ({{ Number(newRecord.taxRate || 0) }}%)
                </div>
                <div class="text-end">{{ formatMoney(totals.tax) }}</div>
                <div class="font-semibold">Total</div>
                <div class="text-end font-semibold">
                    {{ formatMoney(totals.total, newRecord.currency) }}
                </div>
            </div>
        </div>

        <div class="flex items-center gap-4">
            <Button
                type="submit"
                :label="props.invoiceProp ? 'Save Draft' : 'Create Draft'"
                icon="pi pi-check"
                :loading="request?.isLoading"
            />
            <span class="text-sm text-slate-500">
                The invoice gets its number when you issue it.
            </span>
        </div>
    </form>
</template>

<script setup>
const props = defineProps({
    customerIdProp: {
        type: Number,
    },
    // an invoice from get_invoice, to edit a draft
    invoiceProp: {
        type: Object,
    },
});

const emit = defineEmits(["invoiceSaved"]);

const addDays = (date, days) => {
    const d = new Date(date + "T00:00:00");
    d.setDate(d.getDate() + days);
    return toLocaleDate(d);
};

let nextKey = 0;
const emptyItem = (values = {}) => ({
    key: nextKey++,
    customerServiceId: null,
    description: null,
    quantity: 1,
    unitPrice: null,
    periodStart: null,
    periodEnd: null,
    ...values,
});

const invoice = props.invoiceProp;
const today = toLocaleDate(new Date());
const newRecord = ref({
    currency: invoice?.currency ?? null,
    issueDate: invoice?.issueDate ?? today,
    dueDate: invoice?.dueDate ?? addDays(today, 14),
    discountType: invoice?.discountType ?? "amount",
    discountValue: invoice ? Number(invoice.discountValue) : 0,
    taxRate: invoice ? Number(invoice.taxRate) : 0,
    notes: invoice?.notes ?? null,
    items: invoice?.items?.length
        ? invoice.items.map((item) =>
              emptyItem({
                  customerServiceId: item.customerServiceId,
                  description: item.description,
                  quantity: Number(item.quantity),
                  unitPrice: Number(item.unitPrice),
                  periodStart: item.periodStart,
                  periodEnd: item.periodEnd,
              }),
          )
        : [emptyItem()],
});
const request = ref();

const customerId = computed(() => invoice?.customerId ?? props.customerIdProp);

const services = ref(
    useCustomAxios(
        "get_one_customer_services",
        { customerId: customerId.value, perPage: 200 },
        null,
        false,
    ),
);

const servicesById = computed(() =>
    Object.fromEntries(
        (services.value?.data?.items || []).map((service) => [service.id, service]),
    ),
);

// services in the invoice currency (all of them until a currency is chosen); cancelled ones only if already used
const serviceOptions = computed(() =>
    (services.value?.data?.items || [])
        .filter(
            (service) =>
                !newRecord.value.currency ||
                service.currency === newRecord.value.currency,
        )
        .filter(
            (service) =>
                service.status !== "cancelled" ||
                newRecord.value.items.some(
                    (item) => item.customerServiceId === service.id,
                ),
        )
        .map((service) => ({
            id: service.id,
            label: `${service.service} (${intervalLabel(service.intervalUnit, service.intervalCount)})`,
        })),
);

const discountTypeOptions = [
    { value: "amount", label: "Amount" },
    { value: "percent", label: "%" },
];

const addItem = () => newRecord.value.items.push(emptyItem());

const serviceChanged = (item) => {
    const service = servicesById.value[item.customerServiceId];
    if (!service) {
        return;
    }
    newRecord.value.currency ??= service.currency;
    item.description = service.service;
    item.quantity = Number(service.quantity);
    item.unitPrice = Number(service.unitPrice);

    if (service.billingType === "recurring") {
        item.periodStart = service.nextBillingDate || service.startDate;
        periodStartChanged(item);
    } else {
        item.periodStart = null;
        item.periodEnd = null;
    }
};

const periodStartChanged = (item) => {
    const service = servicesById.value[item.customerServiceId];
    if (service?.billingType === "recurring" && item.periodStart) {
        item.periodEnd = billingPeriodEnd(
            item.periodStart,
            service.startDate,
            service.intervalUnit,
            service.intervalCount,
        );
    }
};

const totals = computed(() => {
    const subtotal = newRecord.value.items.reduce(
        (sum, item) =>
            Math.round((sum + lineAmount(item.quantity, item.unitPrice)) * 100) / 100,
        0,
    );
    // the discount comes off the subtotal before tax, as the backend computes it
    const discount =
        newRecord.value.discountType === "percent"
            ? percentOf(subtotal, newRecord.value.discountValue)
            : Math.round(Number(newRecord.value.discountValue || 0) * 100) / 100;
    const taxable = Math.round((subtotal - discount) * 100) / 100;
    const tax = percentOf(taxable, newRecord.value.taxRate);
    return {
        subtotal,
        discount,
        tax,
        total: Math.round((taxable + tax) * 100) / 100,
    };
});

const payload = () => ({
    issueDate: newRecord.value.issueDate,
    dueDate: newRecord.value.dueDate,
    currency: newRecord.value.currency,
    discountType: newRecord.value.discountType,
    discountValue: newRecord.value.discountValue ?? 0,
    taxRate: newRecord.value.taxRate ?? 0,
    notes: newRecord.value.notes,
    items: newRecord.value.items.map(({ key, ...item }) => item),
});

const submit = () => {
    if (invoice) {
        request.value = useCustomAxios("update_invoice", {
            id: invoice.id,
            ...payload(),
        });
    } else {
        request.value = useCustomAxios("add_invoice", {
            customerId: customerId.value,
            ...payload(),
        });
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("invoiceSaved", request.value?.data?.id ?? invoice?.id);
        }
    },
);
</script>
