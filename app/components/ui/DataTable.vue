<template>
    <!-- <div class="mb-4">
        <CommonNewPagination
            :meta="response?.data?.meta"
            @changePage="changePage"
        />
    </div> -->
    <div class="overflow-auto">
        <table>
            <thead>
                <tr>
                    <th v-for="column in clonedColumns">
                        <span
                            v-if="
                                column.sorting == false ||
                                response?.data?.items?.length == 0
                            "
                        >
                            {{ column.label }}
                        </span>
                        <a
                            v-else
                            href="javascript:;"
                            @click="columnClicked(column)"
                            class="flex items-center gap-1"
                        >
                            <span>{{ column.label }}</span>
                            <span
                                class="me-1 grid place-items-center"
                                v-if="column.sort == 'ASC'"
                            >
                                <i class="pi pi-chevron-up text-xs"></i>
                            </span>
                            <span
                                class="me-1 grid place-items-center"
                                v-if="column.sort == 'DESC'"
                            >
                                <i class="pi pi-chevron-down text-xs"></i>
                            </span>
                        </a>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-if="response?.isLoading && !response?.data?.items">
                    <td v-for="column in clonedColumns">
                        <Skeleton />
                    </td>
                </tr>
                <tr>
                    <td
                        :colspan="clonedColumns.length"
                        v-if="
                            response?.isFinished &&
                            response?.data?.items?.length == 0
                        "
                        class="text-center py-4"
                    >
                        No records found
                    </td>
                </tr>
                <slot />
            </tbody>
        </table>
    </div>
</template>
<script setup>
const props = defineProps({
    columns: {
        type: Array,
        required: true,
    },
    response: {
        type: Object,
        required: true,
    },
});

const emit = defineEmits(["getRecords"]);
const params = defineModel("params", { type: Object, required: true });
const clonedColumns = ref([...props.columns]);

const columnClicked = (column) => {
    clonedColumns.value.forEach((col, index) => {
        if (col.nameInDB != column.nameInDB) {
            clonedColumns.value[index].sort = null;
        } else {
            if (column.sort == "ASC") {
                column.sort = "DESC";
            } else {
                column.sort = "ASC";
            }
        }
    });

    if (column.sort == "ASC") {
        params.value.sort = [column.nameInDB];
    } else if (column.sort == "DESC") {
        params.value.sort = [`-${column.nameInDB}`];
    }

    emit("getRecords", params.value);
};

const changePage = (page) => {
    params.value.page = page;
    emit("getRecords", params.value);
};
</script>
