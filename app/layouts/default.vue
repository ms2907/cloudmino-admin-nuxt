<template>
    <div class="flex">
        <div
            v-if="isSidebarOpen"
            class="print:hidden sm:hidden fixed inset-0 z-40 bg-black/40"
            @click="closeSidebar"
        ></div>
        <div
            v-show="isSidebarOpen"
            class="print:hidden max-sm:fixed max-sm:inset-y-0 max-sm:start-0 max-sm:z-50 bg-white shrink-0 w-64 h-screen border-e border-gray-200"
        >
            <AppSidebar />
        </div>
        <div class="flex-1 overflow-x-auto">
            <AppNavbar />
            <div
                class="h-[calc(100vh-65px)] sm:h-[calc(100vh-75px)] p-4 sm:p-8 bg-[var(--p-primary-50)] overflow-y-auto print:bg-white print:p-0 print:h-auto print:overflow-visible"
            >
                <slot />
            </div>
        </div>
    </div>
    <Toast class="print:hidden" />
    <ConfirmDialog></ConfirmDialog>
    <AppCommandPalette />
</template>
<script setup>
import Toast from "primevue/toast";

const { isOpen: isSidebarOpen, close: closeSidebar } = useSidebar();

// on mobile the sidebar overlays the page, so close it after navigating
const route = useRoute();
watch(
    () => route.fullPath,
    () => {
        if (window.innerWidth < 640) closeSidebar();
    }
);
</script>
