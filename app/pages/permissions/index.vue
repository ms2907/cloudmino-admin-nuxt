<template>
    <Skeleton class="h-96!" v-if="records?.isLoading && !records?.data" />
    <Card v-else>
        <template #title>
            <div class="flex items-center justify-between">
                <div
                    class="text-[var(--p-card-title-font-size)] font-[var(--p-card-title-font-weight)]"
                >
                    Permissions
                </div>
            </div>
            <Divider />
        </template>
        <template #content>
            <div class="grid md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-6">
                <!-- Groups -->
                <div class="flex flex-col md:h-[calc(100vh-250px)] min-h-0">
                    <div class="mb-3 font-semibold">
                        Groups
                        <span class="text-sm font-normal text-gray-500">
                            ({{ groups.length }})
                        </span>
                    </div>
                    <form class="mb-4" @submit.prevent="addGroup">
                        <div class="flex gap-2">
                            <InputText
                                class="flex-1"
                                v-model="newGroupName"
                                placeholder="New group name"
                                required
                            />
                            <Button
                                :loading="newGroupRequest?.isLoading"
                                :disabled="!newGroupName.trim()"
                                type="submit"
                                severity="secondary"
                                icon="pi pi-plus"
                                label="Add"
                            />
                        </div>
                    </form>
                    <div class="grid gap-2 overflow-y-auto min-h-0 pe-1">
                        <div
                            v-if="!groups.length"
                            class="text-center bg-slate-100 dark:bg-slate-800 p-4 rounded-lg"
                        >
                            No groups yet
                        </div>
                        <div
                            v-for="group in groups"
                            :key="group.id"
                            class="flex items-center justify-between gap-2 cursor-pointer px-3 py-2 border rounded-lg transition-colors"
                            :class="
                                group.id === selectedGroupId
                                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950'
                                    : 'border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800'
                            "
                            @click="selectedGroupId = group.id"
                        >
                            <div class="min-w-0">
                                <div class="font-medium break-words">
                                    {{ group.name }}
                                </div>
                                <div class="text-xs text-gray-500">
                                    {{ group.actions?.length || 0 }}
                                    permission{{
                                        group.actions?.length === 1 ? "" : "s"
                                    }}
                                </div>
                            </div>
                            <Button
                                v-tooltip.top="'Delete group'"
                                variant="text"
                                severity="danger"
                                size="small"
                                rounded
                                icon="pi pi-trash"
                                aria-label="Delete group"
                                @click.stop="confirmDeleteGroup(group)"
                            />
                        </div>
                    </div>
                </div>

                <!-- System actions -->
                <div class="flex flex-col md:h-[calc(100vh-250px)] min-h-0">
                    <div class="mb-3 font-semibold">
                        <template v-if="selectedGroup">
                            Permissions of
                            <span class="text-blue-600 dark:text-blue-400">
                                {{ selectedGroup.name }}
                            </span>
                            <span class="text-sm font-normal text-gray-500">
                                ({{ selectedGroupActionIds.size }} /
                                {{ systemActions.length }})
                            </span>
                        </template>
                        <template v-else>System Permissions</template>
                    </div>
                    <div class="flex flex-wrap gap-2 mb-3">
                        <IconField class="flex-1 min-w-48">
                            <InputIcon class="pi pi-search" />
                            <InputText
                                class="w-full"
                                v-model="actionsSearch"
                                placeholder="Search by code, name or description"
                            />
                        </IconField>
                        <SelectButton
                            v-model="membershipFilter"
                            :options="membershipFilterOptions"
                            option-label="label"
                            option-value="value"
                            :allow-empty="false"
                            :disabled="!selectedGroup"
                        />
                    </div>
                    <Message
                        v-if="!selectedGroup"
                        severity="info"
                        size="small"
                        class="mb-3"
                    >
                        Select a group to add or remove its permissions
                    </Message>
                    <div class="grid gap-2 overflow-y-auto min-h-0 pe-1">
                        <div
                            v-if="!filteredSystemActions.length"
                            class="text-center bg-slate-100 dark:bg-slate-800 p-4 rounded-lg"
                        >
                            No permissions match
                        </div>
                        <label
                            v-for="action in filteredSystemActions"
                            :key="action.id"
                            class="flex items-start gap-3 p-3 border rounded-lg transition-colors"
                            :class="[
                                selectedGroup
                                    ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800'
                                    : '',
                                selectedGroupActionIds.has(action.id)
                                    ? 'border-blue-300 dark:border-blue-800'
                                    : 'border-gray-300 dark:border-gray-700',
                            ]"
                        >
                            <div class="pt-0.5 w-5 flex justify-center">
                                <i
                                    v-if="pendingActionIds.has(action.id)"
                                    class="pi pi-spin pi-spinner text-gray-500"
                                />
                                <Checkbox
                                    v-else
                                    binary
                                    :model-value="
                                        selectedGroupActionIds.has(action.id)
                                    "
                                    :disabled="!selectedGroup"
                                    @update:model-value="
                                        toggleAction(action, $event)
                                    "
                                />
                            </div>
                            <div class="min-w-0 flex-1">
                                <div class="font-medium">
                                    <span
                                        v-if="action.code"
                                        class="font-mono text-gray-500 me-1.5"
                                        >#{{ action.code }}</span
                                    >{{ action.englishDescription }}
                                </div>
                                <div
                                    v-if="action.arabicDescription"
                                    class="text-sm text-gray-500"
                                    dir="rtl"
                                >
                                    {{ action.arabicDescription }}
                                </div>
                                <code
                                    class="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                    >{{ action.actionName }}</code
                                >
                                <div class="flex flex-wrap gap-1 mt-2">
                                    <span
                                        v-if="!action.groups?.length"
                                        class="text-xs text-gray-500 italic"
                                    >
                                        Not in any group
                                    </span>
                                    <span
                                        v-for="group in action.groups"
                                        :key="group.id"
                                        class="text-xs px-2 py-0.5 rounded-xl"
                                        :class="
                                            group.systemActionGroupId ===
                                            selectedGroupId
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                        "
                                    >
                                        {{ group.groupName }}
                                    </span>
                                </div>
                            </div>
                        </label>
                    </div>
                </div>
            </div>
        </template>
    </Card>
</template>

<script setup>
import { useToast } from "primevue/usetoast";
import { useConfirm } from "primevue/useconfirm";

onBeforeMount(() => {
    getRecords();
});

const toast = useToast();
const confirm = useConfirm();
const records = ref();
const newGroupName = ref("");
const newGroupRequest = ref();
const selectedGroupId = ref(null);
const actionsSearch = ref("");
const membershipFilter = ref("all");
const membershipFilterOptions = [
    { label: "All", value: "all" },
    { label: "In group", value: "in" },
    { label: "Not in group", value: "out" },
];
// Ids of the system actions whose add/remove request is running
const pendingActionIds = ref(new Set());

const getRecords = () => {
    records.value = useCustomAxios(
        "get_system_actions_and_groups",
        {},
        records.value?.data,
    );
    return records.value;
};

const groups = computed(() => records.value?.data?.systemActionGroups ?? []);
const systemActions = computed(() => records.value?.data?.systemActions ?? []);

const selectedGroup = computed(() =>
    groups.value.find((g) => g.id === selectedGroupId.value),
);

// system action id -> system_action_group_actions id, for the selected group
const selectedGroupActionLinks = computed(
    () =>
        new Map(
            (selectedGroup.value?.actions ?? []).map((a) => [
                a.systemActionId,
                a.id,
            ]),
        ),
);
const selectedGroupActionIds = computed(
    () => new Set(selectedGroupActionLinks.value.keys()),
);

// Keep a group selected: default to the first one, and drop a deleted one
watch(
    groups,
    (list) => {
        if (!list.some((g) => g.id === selectedGroupId.value)) {
            selectedGroupId.value = list[0]?.id ?? null;
        }
    },
    { immediate: true },
);

const filteredSystemActions = computed(() => {
    const search = actionsSearch.value.trim().toLowerCase();
    return systemActions.value.filter((action) => {
        if (selectedGroup.value && membershipFilter.value !== "all") {
            const inGroup = selectedGroupActionIds.value.has(action.id);
            if (inGroup !== (membershipFilter.value === "in")) {
                return false;
            }
        }
        if (!search) {
            return true;
        }
        return [
            action.code?.toString(),
            action.actionName,
            action.arabicDescription,
            action.englishDescription,
        ].some((text) => text?.toLowerCase().includes(search));
    });
});

const addGroup = () => {
    const name = newGroupName.value.trim();
    if (!name) {
        return;
    }
    newGroupRequest.value = useCustomAxios("add_system_action_group", {
        name,
    });
};

const confirmDeleteGroup = (group) => {
    if (group.actions?.length > 0) {
        toast.add({
            severity: "error",
            summary: "Error",
            detail: "Remove all permissions from the group before deleting it",
            life: 5000,
        });
        return;
    }
    confirm.require({
        header: "Delete group",
        message: `The group "${group.name}" will be deleted. Are you sure?`,
        icon: "pi pi-exclamation-triangle",
        rejectProps: {
            label: "Cancel",
            severity: "secondary",
            outlined: true,
        },
        acceptProps: {
            label: "Delete",
            severity: "danger",
        },
        accept: () => {
            useCustomAxios("delete_system_action_group", {
                id: group.id,
            }).then(
                () => getRecords(),
                // a failed request is reported by the axios interceptor
                () => {},
            );
        },
    });
};

const toggleAction = (action, checked) => {
    if (!selectedGroupId.value || pendingActionIds.value.has(action.id)) {
        return;
    }
    let request;
    if (checked) {
        request = useCustomAxios("add_system_action_group_action", {
            systemActionGroupId: selectedGroupId.value,
            systemActionId: action.id,
        });
    } else {
        const linkId = selectedGroupActionLinks.value.get(action.id);
        if (!linkId) {
            return;
        }
        request = useCustomAxios("delete_system_action_group_action", {
            id: linkId,
        });
    }
    pendingActionIds.value.add(action.id);
    request
        // keep the spinner until the refreshed data shows the new state
        .then(() => getRecords())
        // a failed request is reported by the axios interceptor
        .catch(() => {})
        .finally(() => pendingActionIds.value.delete(action.id));
};

watch(
    () => newGroupRequest.value?.isFinished,
    () => {
        if (
            newGroupRequest.value?.isFinished &&
            !newGroupRequest.value?.error
        ) {
            newGroupName.value = "";
            getRecords();
        }
    },
);
</script>
