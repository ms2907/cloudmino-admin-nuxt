<template>
    <Card>
        <template #title>
            <div
                class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
            >
                Unpaid Invoices
            </div>
            <Divider />
        </template>
        <template #content>
            <div class="mb-6 grid sm:grid-cols-4 gap-4">
                <div
                    v-for="total in records?.data?.totals || []"
                    class="rounded-lg border border-slate-200 p-4"
                >
                    <div class="text-sm text-slate-500">
                        {{ total.count }} invoice{{ total.count == 1 ? "" : "s" }}
                    </div>
                    <div class="text-xl font-semibold">
                        {{ formatMoney(total.balance, total.currency) }}
                    </div>
                </div>
            </div>

            <form class="mb-4" @submit.prevent="search">
                <div class="flex flex-wrap gap-4 items-center">
                    <SelectButton
                        :options="views"
                        optionLabel="label"
                        optionValue="value"
                        :allowEmpty="false"
                        v-model="view"
                        @update:modelValue="search"
                    />
                    <div class="w-48">
                        <ListsCurrenciesList
                            placeholder="Currency"
                            showClear
                            v-model="requestParams.currency"
                        />
                    </div>
                    <div v-if="view === 'dueBy'" class="w-48">
                        <PrimeDatePicker
                            placeholder="Due by"
                            v-model="requestParams.dueBy"
                        />
                    </div>
                    <div>
                        <Button
                            type="submit"
                            severity="secondary"
                            icon="pi pi-search"
                            label="Search"
                        />
                    </div>
                </div>
            </form>

            <div class="mb-4">
                <UiNewDataTable
                    :columns="[
                        { label: 'Number', nameInDB: 'number' },
                        { label: 'Customer', nameInDB: 'customerName' },
                        { label: 'Due Date', nameInDB: 'dueDate' },
                        { label: 'Total' },
                        { label: 'Paid' },
                        { label: 'Balance', nameInDB: 'balance' },
                        { label: '' },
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
                        <td class="whitespace-nowrap">{{ record?.number }}</td>
                        <td>{{ record?.customerName }}</td>
                        <td class="date">{{ record?.dueDate }}</td>
                        <td class="whitespace-nowrap">
                            {{ formatMoney(record?.total, record?.currency) }}
                        </td>
                        <td class="whitespace-nowrap">
                            {{ formatMoney(record?.amountPaid) }}
                        </td>
                        <td class="whitespace-nowrap font-semibold">
                            {{ formatMoney(record?.balance, record?.currency) }}
                        </td>
                        <td>
                            <Tag
                                v-if="record?.daysOverdue > 0"
                                severity="danger"
                                :value="`${record?.daysOverdue} day${record?.daysOverdue == 1 ? '' : 's'} overdue`"
                            />
                            <Tag
                                v-else-if="record?.dueDate === today"
                                severity="warn"
                                value="Due today"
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
</template>

<script setup>
onBeforeMount(() => {
    getRecords();
});

const today = toLocaleDate(new Date());
const views = [
    { label: "All unpaid", value: "all" },
    { label: "Overdue", value: "overdue" },
    { label: "Due by", value: "dueBy" },
];
const view = ref("all");
const records = ref();
const requestParams = ref({
    page: 1,
    dueBy: today,
});

const getRecords = () => {
    const { dueBy, ...params } = requestParams.value;
    records.value = useCustomAxios(
        "get_unpaid_invoices",
        {
            ...params,
            overdueOnly: view.value === "overdue",
            dueBy: view.value === "dueBy" ? dueBy : null,
        },
        records.value?.data,
    );
};

const search = () => {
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
