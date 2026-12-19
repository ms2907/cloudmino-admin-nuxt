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
                        <template
                            v-if="!column.nameInDB || records?.length == 0"
                        >
                            {{ column.label }}
                        </template>
                        <a
                            v-else
                            href="javascript:;"
                            @click="columnClicked(column)"
                            class="flex items-center gap-1 h-full"
                        >
                            <span>{{ column.label }}</span>
                            <span
                                class="me-1 grid place-items-center"
                                v-if="column.sort == 'ASC'"
                            >
                                <i class="pi pi-sort-up text-slate-400"></i>
                            </span>
                            <span
                                class="me-1 grid place-items-center"
                                v-else-if="column.sort == 'DESC'"
                            >
                                <i class="pi pi-sort-down text-slate-400"></i>
                            </span>
                            <span class="me-1 grid place-items-center" v-else>
                                <i class="pi pi-sort text-slate-400"></i>
                            </span>
                        </a>
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-if="isLoading && records?.length == 0">
                    <td v-for="column in clonedColumns">
                        <Skeleton />
                    </td>
                </tr>
                <tr>
                    <td
                        :colspan="clonedColumns.length"
                        v-if="isFinished && records?.length == 0"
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
    isLoading: {
        type: Boolean,
    },
    isFinished: {
        type: Boolean,
    },
    records: {
        type: Array,
        required: true,
    },
});

const emit = defineEmits(["getRecords"]);
const params = defineModel("params", { type: Object });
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
