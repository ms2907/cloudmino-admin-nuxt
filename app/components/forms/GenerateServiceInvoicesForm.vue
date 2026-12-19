<template>
    <form @submit.prevent="submit">
        <UiRequestErrors :request="request" />
        <div class="mb-4 grid sm:grid-cols-4 gap-4">
            <div>
                <label class="mb-2 block">Bill periods up to</label>
                <PrimeDatePicker
                    v-model="params.asOfDate"
                    @update:modelValue="getBillable"
                />
            </div>
            <div>
                <label class="mb-2 block">Issue Date</label>
                <PrimeDatePicker v-model="params.issueDate" />
            </div>
            <div>
                <label class="mb-2 block">Due in (days)</label>
                <InputNumber
                    fluid
                    showButtons
                    :min="0"
                    :max="365"
                    v-model="params.dueDays"
                />
            </div>
            <div>
                <label class="mb-2 block">Tax Rate (%)</label>
                <InputNumber
                    fluid
                    :min="0"
                    :max="100"
                    :maxFractionDigits="2"
                    v-model="params.taxRate"
                />
            </div>
        </div>

        <div class="mb-4 overflow-auto max-h-96">
            <table class="text-sm">
                <thead>
                    <tr>
                        <th>Customer</th>
                        <th>Service</th>
                        <th>Periods</th>
                        <th class="!text-end">Amount</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="billable?.isLoading && !billable?.data">
                        <td colspan="4"><Skeleton /></td>
                    </tr>
                    <tr v-else-if="!billable?.data?.length">
                        <td colspan="4" class="text-center py-4">
                            Nothing to bill up to this date.
                        </td>
                    </tr>
                    <tr v-for="service in billable?.data || []">
                        <td>{{ service.customerName }}</td>
                        <td>{{ service.service }}</td>
                        <td>
                            <div
                                v-for="period in service.periods"
                                class="whitespace-nowrap"
                            >
                                <template v-if="period.start">
                                    {{ period.start }} → {{ period.end }}
                                </template>
                                <template v-else>One time</template>
                            </div>
                        </td>
                        <td class="text-end whitespace-nowrap">
                            {{ formatMoney(service.amount, service.currency) }}
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="flex items-center gap-4">
            <Button
                type="submit"
                label="Create Draft Invoices"
                icon="pi pi-check"
                :disabled="!billable?.data?.length"
                :loading="request?.isLoading"
            />
            <span class="text-sm text-slate-500">
                One draft per customer and currency. Review the drafts, then
                issue them.
            </span>
        </div>
    </form>
</template>

<script setup>
const props = defineProps({
    // limit to one customer
    customerIdProp: {
        type: Number,
    },
});

const emit = defineEmits(["invoicesGenerated"]);
const today = toLocaleDate(new Date());
const params = ref({
    asOfDate: today,
    issueDate: today,
    dueDays: 14,
    taxRate: 0,
});
const billable = ref();
const request = ref();

const getBillable = () => {
    billable.value = useCustomAxios(
        "get_billable_services",
        { asOfDate: params.value.asOfDate, customerId: props.customerIdProp },
        billable.value?.data,
        false,
    );
};
getBillable();

const submit = () => {
    request.value = useCustomAxios("generate_service_invoices", {
        ...params.value,
        customerId: props.customerIdProp,
    });
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("invoicesGenerated", request.value?.data?.invoices || []);
        }
    },
);
</script>
