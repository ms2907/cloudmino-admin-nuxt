<template>
    <Card>
        <template #title>
            <div
                class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
            >
                Logs
            </div>
        </template>
        <template #subtitle>
            Logs of all the actions performed by the users.
        </template>
        <template #content>
            <div class="mb-4">
                <DataTable
                    :value="records?.data?.items"
                    tableStyle="min-width: 50rem"
                    :loading="records?.isLoading"
                >
                    <Column field="id" header="#"></Column>
                    <Column field="application" header="Name"></Column>
                    <Column field="userName" header="Name"></Column>
                    <Column field="ipAddress" header="IP Address"></Column>
                    <Column field="country" header="Country"></Column>
                    <Column field="handler" header="Handler"></Column>
                    <Column
                        field="message"
                        header="Message"
                        style="min-width: 250px"
                    ></Column>
                    <Column
                        :field="(data) => toReadableDate(data.createdAt)"
                        header="Added On"
                        style="min-width: 250px"
                    ></Column>
                    <Column header="Actions">
                        <template #body="{ data }">
                            <div class="text-end">
                                <Button
                                    size="small"
                                    icon="pi pi-eye"
                                    severity="secondary"
                                    @click="viewRecord(data)"
                                />
                            </div>
                        </template>
                    </Column>
                </DataTable>
            </div>
            <Paginator
                :rows="records?.data?.meta?.perPage"
                :totalRecords="records?.data?.meta?.totalCount"
                :template="{
                    '640px':
                        'PrevPageLink PageLinks NextPageLink JumpToPageDropdown',
                    default:
                        'FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink JumpToPageDropdown',
                }"
                @page="(event) => pageChanged(event)"
            ></Paginator>
        </template>
    </Card>
    <Dialog
        v-model:visible="isLogDetailsDialogVisible"
        modal
        dismissableMask
        header="Log Details"
        :style="{ width: 'calc(100vw - 4rem)' }"
    >
        <div>
            <div>
                <!-- Basic Information -->
                <div class="bg-white rounded-lg shadow mb-6 overflow-hidden">
                    <div class="p-6 border-b border-gray-200">
                        <h2
                            class="text-xl font-semibold flex items-center gap-2"
                        >
                            Error Details
                        </h2>
                        <p class="text-gray-600 mt-2">
                            Internal Server Error: Failed to process user
                            registration
                        </p>
                    </div>
                    <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <p class="text-sm font-medium text-gray-500">
                                Error ID
                            </p>
                            <div class="flex items-center gap-2 mt-1">
                                <code
                                    class="bg-gray-100 px-2 py-1 rounded text-sm"
                                    >{{ logToView?.id }}</code
                                >
                            </div>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-500">
                                Status Code
                            </p>
                            <span
                                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 mt-1"
                            >
                                {{ logToView?.statusCode }}
                            </span>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-500">
                                Created At
                            </p>
                            <p class="mt-1 text-sm text-gray-900">
                                {{ toReadableDate(logToView?.createdAt) }}
                            </p>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-500">
                                Application
                            </p>
                            <p class="mt-1 text-sm text-gray-900">
                                {{ logToView?.application }}
                            </p>
                        </div>
                    </div>
                </div>
                <!-- User Information -->
                <div class="bg-white rounded-lg shadow mb-6">
                    <div class="p-6">
                        <h2
                            class="text-lg font-semibold flex items-center gap-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-5 w-5 text-gray-500"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <path
                                    d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
                                />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            User Information
                        </h2>
                        <div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    User ID
                                </p>
                                <p class="mt-1 text-sm text-gray-900">
                                    {{ logToView?.userId }}
                                </p>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Username
                                </p>
                                <p class="mt-1 text-sm text-gray-900">
                                    {{ logToView?.userName }}
                                </p>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Auth Key
                                </p>
                                <code
                                    class="block mt-1 bg-gray-100 px-2 py-1 rounded text-sm"
                                    >{{ logToView?.userAuthKey }}</code
                                >
                            </div>
                        </div>
                    </div>
                </div>
                <!-- Stack Trace -->
                <div class="bg-white rounded-lg shadow mb-6">
                    <div class="p-6">
                        <h2
                            class="text-lg font-semibold flex items-center gap-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-5 w-5 text-gray-500"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <path
                                    d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                                />
                                <path
                                    d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                                />
                            </svg>
                            Stack Trace
                        </h2>
                        <pre
                            class="mt-4 bg-gray-100 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap text-sm"
                        >
                            {{ logToView?.stackTrace }}
                        </pre>
                    </div>
                </div>
                <!-- Request Information -->
                <div class="bg-white rounded-lg shadow">
                    <div class="p-6">
                        <h2
                            class="text-lg font-semibold flex items-center gap-2"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                class="h-5 w-5 text-gray-500"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                            >
                                <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="2"
                                    ry="2"
                                />
                                <line x1="3" y1="9" x2="21" y2="9" />
                                <line x1="9" y1="21" x2="9" y2="9" />
                            </svg>
                            Request Information
                        </h2>
                        <div class="mt-4 space-y-4">
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Method & Path
                                </p>
                                <div class="mt-1 flex items-center gap-2">
                                    <span
                                        class="px-2 py-1 bg-gray-100 rounded text-sm font-mono"
                                        >{{ logToView?.requestMethod }}</span
                                    >
                                    <span class="text-sm text-gray-900">{{
                                        logToView?.requestPath
                                    }}</span>
                                </div>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Headers
                                </p>
                                <pre
                                    class="mt-1 bg-gray-100 p-4 rounded-lg overflow-x-auto whitespace-pre-wrap text-sm"
                                >
                                    {{ JSON.parse(logToView?.requestHeaders) }}
                                </pre>
                            </div>
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <p
                                        class="text-sm font-medium text-gray-500"
                                    >
                                        IP Address
                                    </p>
                                    <div
                                        class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                    >
                                        {{ logToView?.ipAddress }}
                                    </div>
                                </div>
                                <div>
                                    <p
                                        class="text-sm font-medium text-gray-500"
                                    >
                                        Country
                                    </p>
                                    <div
                                        class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                    >
                                        {{ logToView?.country }}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Request Body
                                </p>
                                <pre
                                    class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                >
                                    {{ JSON.parse(logToView?.requestBody) }}
                                </pre>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Request Cookies
                                </p>
                                <pre
                                    class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                >
                                    {{ JSON.parse(logToView?.requestCookies) }}
                                </pre>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Model
                                </p>
                                <div
                                    class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                >
                                    {{ logToView?.model }}
                                </div>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-500">
                                    Model Errors
                                </p>
                                <pre
                                    class="mt-1 bg-gray-100 p-2 rounded-md text-sm overflow-x-auto"
                                >
                                    {{ JSON.parse(logToView?.modelErrors) }}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
import { useCustomAxios } from "@/utils/useCustomAxios";
import { toReadableDate } from "@/utils/toReadableDate";

onBeforeMount(() => {
    // getRecords();
});

const records = ref();
const requestParams = ref({
    page: 1,
});
const isLogDetailsDialogVisible = ref(false);
const logToView = ref();

const getRecords = () => {
    records.value = useCustomAxios(
        "get_logs",
        requestParams.value,
        records?.value?.data
    );
};

const pageChanged = (event) => {
    if (requestParams.value.page != event.page + 1) {
        requestParams.value.page = event.page + 1;
        getRecords();
    }
};

const viewRecord = (log) => {
    logToView.value = log;
    isLogDetailsDialogVisible.value = true;
};
</script>
