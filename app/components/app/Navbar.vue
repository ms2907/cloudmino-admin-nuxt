<template>
    <div
        class="print:hidden flex items-center justify-between py-4 px-8 border-b border-gray-200"
    >
        <div class="flex-1 flex items-center">
            <Button
                :icon="isSidebarOpen ? 'pi pi-times' : 'pi pi-bars'"
                severity="secondary"
                variant="text"
                :aria-label="isSidebarOpen ? 'Close sidebar' : 'Open sidebar'"
                @click="toggleSidebar"
            />
        </div>
        <button
            type="button"
            class="hidden sm:flex items-center gap-3 w-64 px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-500 hover:bg-gray-50 cursor-pointer"
            @click="openPalette"
        >
            <i class="pi pi-search"></i>
            <span class="flex-1 text-left">Search pages…</span>
            <kbd class="text-xs border border-gray-200 rounded px-1.5 py-0.5">
                {{ shortcutLabel }}
            </kbd>
        </button>
        <div class="flex-1 flex justify-end">
            <Button
                class="border !rounded-full"
                icon="pi pi-user"
                severity="secondary"
                variant="outlined"
                @click="toggle"
            />
            <Menu ref="dropdownMenu" :model="dropdownMenuItems" :popup="true" />
        </div>
    </div>
</template>

<script setup>
const { isOpen: isSidebarOpen, toggle: toggleSidebar } = useSidebar();
const { open: openPalette, shortcutLabel } = useCommandPalette();

const dropdownMenu = ref();
const dropdownMenuItems = ref([
    {
        label: "Profile",
        icon: "pi pi-user",
        command: () => {
            navigateTo("/profile");
        },
    },
    {
        label: "Logout",
        icon: "pi pi-sign-out",
        command: () => {
            navigateTo("/auth/logout");
        },
    },
]);

const toggle = (event) => {
    dropdownMenu.value.toggle(event);
};
</script>
<style scoped>
.router-link-exact-active {
    background: var(--p-button-secondary-background);
    border: 1px solid var(--p-button-secondary-border-color);
    color: var(--p-button-secondary-color);
    border-radius: var(--p-button-border-radius);
}
</style>
