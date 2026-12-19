<template>
    <div
        class="grid place-items-center h-[calc(100svh-11rem)] sm:h-[calc(100svh-16rem)]"
    >
        <h4 class="animate-pulse">جاري تسجيل الخروج</h4>
    </div>
</template>
<script setup>
import { logout } from "@/utils/logout";

onBeforeMount(() => {
    logout();
});
</script>
