<template>
    <Skeleton class="h-96!" v-if="record?.isLoading && !record?.data" />
    <div v-else>
        <Card class="mb-8">
            <template #title>
                <div class="flex items-center justify-between gap-4">
                    <div>User</div>
                    <div class="flex items-center gap-2">
                        <Button
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-pencil"
                            label="Edit"
                            @click="isEditRecordDialogVisible = true"
                        />
                    </div>
                </div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <div class="grid sm:grid-cols-2 gap-4 mb-4">
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Name</div>
                        <div class="col-span-2">
                            {{ record?.data?.name }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Email</div>
                        <div class="col-span-2">
                            {{ record?.data?.email }}
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">Account Status</div>
                        <div class="col-span-2">
                            <UiBooleanTag
                                trueLabel="Active"
                                falseLabel="Inactive"
                                :value="record?.data?.isActive"
                            />
                        </div>
                    </div>
                    <div class="grid grid-cols-3 gap-2">
                        <div class="font-semibold">User Type</div>
                        <div class="col-span-2">
                            <Tag
                                :severity="
                                    record?.data?.isAdmin
                                        ? 'success'
                                        : 'secondary'
                                "
                                :value="
                                    record?.data?.isAdmin
                                        ? 'System Admin'
                                        : 'Normal User'
                                "
                            />
                        </div>
                    </div>
                </div>
            </template>
        </Card>
        <Card>
            <template #title>
                <div class="flex items-center justify-between gap-4">
                    <div>Permissions</div>
                    <div class="flex items-center gap-2">
                        <Button
                            v-if="!record?.data?.isAdmin"
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-plus"
                            label="Add group permissions"
                            @click="isAddGroupActionsDialogVisible = true"
                        />
                        <Button
                            v-if="!record?.data?.isAdmin"
                            size="small"
                            variant="outlined"
                            severity="secondary"
                            icon="pi pi-copy"
                            label="Clone from user"
                            @click="isCloneUserPermissionsDialogVisible = true"
                        />
                    </div>
                </div>
                <Divider class="my-2" />
            </template>
            <template #content>
                <div class="text-center" v-if="record?.data?.isAdmin">
                    This user has all permissions
                </div>
                <div v-else class="grid gap-4">
                    <div class="flex flex-wrap items-center gap-2">
                        <IconField class="flex-1 min-w-64">
                            <InputIcon class="pi pi-search" />
                            <InputText
                                class="w-full"
                                v-model="actionsSearch"
                                placeholder="Search by code, name or description"
                            />
                            <InputIcon
                                v-if="actionsSearch"
                                class="pi pi-times cursor-pointer"
                                title="Clear search"
                                @click="actionsSearch = ''"
                            />
                        </IconField>
                        <SelectButton
                            v-model="actionsKind"
                            :options="actionKinds"
                            optionLabel="label"
                            optionValue="value"
                            :allowEmpty="false"
                            size="small"
                        />
                    </div>

                    <div class="grid lg:grid-cols-2 gap-4">
                        <div
                            v-for="panel in actionPanels"
                            :key="panel.key"
                            class="flex flex-col border border-slate-200 rounded-lg overflow-hidden"
                        >
                            <div
                                class="flex items-center justify-between gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200"
                            >
                                <div class="flex items-center gap-2 font-semibold">
                                    <i :class="[panel.icon, panel.iconClass]" />
                                    {{ panel.title }}
                                </div>
                                <Tag
                                    rounded
                                    :severity="panel.severity"
                                    :value="
                                        panel.actions.length === panel.total
                                            ? `${panel.total}`
                                            : `${panel.actions.length} / ${panel.total}`
                                    "
                                />
                            </div>
                            <div
                                class="h-128 overflow-y-auto divide-y divide-slate-100"
                            >
                                <div
                                    v-if="panel.actions.length === 0"
                                    class="text-center text-slate-500 p-8"
                                >
                                    {{
                                        panel.total === 0
                                            ? panel.emptyText
                                            : "No permissions match the search"
                                    }}
                                </div>
                                <div
                                    v-for="action in panel.actions"
                                    :key="action.id"
                                    class="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-slate-50"
                                >
                                    <div class="min-w-0 grid gap-1">
                                        <div class="font-medium">
                                            <span
                                                v-if="action.code"
                                                class="font-mono text-slate-500 me-1.5"
                                                >#{{ action.code }}</span
                                            >{{ action.englishDescription }}
                                        </div>
                                        <div
                                            class="flex flex-wrap items-center gap-2 text-sm text-slate-500"
                                        >
                                            <code
                                                class="text-xs px-1.5 py-0.5 rounded bg-slate-100 text-slate-700"
                                                >{{ action.actionName }}</code
                                            >
                                            <span dir="rtl">{{
                                                action.arabicDescription
                                            }}</span>
                                        </div>
                                    </div>
                                    <Button
                                        size="small"
                                        variant="outlined"
                                        class="shrink-0"
                                        :severity="panel.buttonSeverity"
                                        :icon="panel.buttonIcon"
                                        :label="panel.buttonLabel"
                                        :loading="pendingActionIds.has(action.id)"
                                        @click="panel.onClick(action.id)"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </template>
        </Card>
    </div>

    <Dialog
        v-model:visible="isEditRecordDialogVisible"
        dismissableMask
        modal
        header="Edit User"
        :style="{ width: '36rem' }"
    >
        <FormsUserForm :record="record?.data" @recordSaved="recordSaved" />
    </Dialog>

    <Dialog
        v-model:visible="isAddGroupActionsDialogVisible"
        dismissableMask
        modal
        header="Add Group Permissions"
        :style="{ width: '36rem' }"
    >
        <FormsAddGroupActionsToUser
            :userId="recordId"
            @recordSaved="recordSaved"
        />
    </Dialog>

    <Dialog
        v-model:visible="isCloneUserPermissionsDialogVisible"
        dismissableMask
        modal
        header="Clone Permissions From Another User"
        :style="{ width: '36rem' }"
    >
        <FormsCloneUserPermissions
            :userId="recordId"
            @recordSaved="recordSaved"
        />
    </Dialog>
</template>

<script setup>
onBeforeMount(() => {
    if (!recordId?.value) {
        return navigateTo("/users");
    }
    getRecord();
});

const recordId = useState("userId");
const isEditRecordDialogVisible = ref(false);
const isAddGroupActionsDialogVisible = ref(false);
const isCloneUserPermissionsDialogVisible = ref(false);
const record = ref();
const userAssignedActionsClone = ref([]);
const userUnassignedActionsClone = ref([]);

const getRecord = () => {
    record.value = useCustomAxios(
        "get_user",
        { id: recordId.value },
        record.value?.data,
    );
};

// Ids of the rows whose assign / unassign request is running, so their button shows a spinner
const pendingActionIds = ref(new Set());

const runActionRequest = (id, request) => {
    if (pendingActionIds.value.has(id)) {
        return;
    }
    pendingActionIds.value.add(id);
    request()
        // a failed request is reported by the axios interceptor
        .then(() => getRecord(), () => {})
        .finally(() => pendingActionIds.value.delete(id));
};

const assignActionToUser = (systemActionId) => {
    runActionRequest(systemActionId, () =>
        useCustomAxios("assign_action_to_user", {
            userId: recordId.value,
            systemActionId: systemActionId,
        }),
    );
};

// userSystemActionId: the id of the user_system_actions row
const unassignActionFromUser = (userSystemActionId) => {
    runActionRequest(userSystemActionId, () =>
        useCustomAxios("unassign_action_from_user", {
            id: userSystemActionId,
        }),
    );
};

const actionsSearch = ref("");
const actionsKind = ref("all");
const actionKinds = [
    { label: "All", value: "all" },
    { label: "View", value: "Get" },
    { label: "Add", value: "Add" },
    { label: "Update", value: "Update" },
    { label: "Delete", value: "Delete" },
    { label: "Other", value: "other" },
];
const actionKindPrefixes = ["Get", "Add", "Update", "Delete"];

// The kind of an action, from the verb its name starts with (GetUsers -> Get)
const actionKind = (actionName) =>
    actionKindPrefixes.find((prefix) =>
        new RegExp(`^${prefix}[A-Z]`).test(actionName ?? ""),
    ) ?? "other";

const filterActions = (actions) => {
    const search = actionsSearch.value.trim().toLowerCase();
    return (actions ?? []).filter(
        (action) =>
            (actionsKind.value === "all" ||
                actionKind(action.actionName) === actionsKind.value) &&
            (!search ||
                [
                    action.code?.toString(),
                    action.actionName,
                    action.arabicDescription,
                    action.englishDescription,
                ].some((text) => text?.toLowerCase().includes(search))),
    );
};

const actionPanels = computed(() => [
    {
        key: "assigned",
        title: "Assigned Permissions",
        icon: "pi pi-check-circle",
        iconClass: "text-green-600",
        severity: "success",
        emptyText: "This user has no assigned permissions",
        total: userAssignedActionsClone.value?.length ?? 0,
        actions: filterActions(userAssignedActionsClone.value),
        buttonSeverity: "danger",
        buttonIcon: "pi pi-times",
        buttonLabel: "Unassign",
        onClick: unassignActionFromUser,
    },
    {
        key: "unassigned",
        title: "Unassigned Permissions",
        icon: "pi pi-circle",
        iconClass: "text-slate-400",
        severity: "secondary",
        emptyText: "All permissions are assigned to this user",
        total: userUnassignedActionsClone.value?.length ?? 0,
        actions: filterActions(userUnassignedActionsClone.value),
        buttonSeverity: "success",
        buttonIcon: "pi pi-check",
        buttonLabel: "Assign",
        onClick: assignActionToUser,
    },
]);

const recordSaved = () => {
    isEditRecordDialogVisible.value = false;
    isAddGroupActionsDialogVisible.value = false;
    isCloneUserPermissionsDialogVisible.value = false;
    getRecord();
};

watch(
    () => record?.value?.isFinished,
    () => {
        if (record?.value?.isFinished && !record?.value?.error) {
            userAssignedActionsClone.value =
                record?.value?.data?.userAssignedActions ?? [];
            userUnassignedActionsClone.value =
                record?.value?.data?.userUnassignedActions ?? [];
        }
    },
    { immediate: true },
);
</script>
