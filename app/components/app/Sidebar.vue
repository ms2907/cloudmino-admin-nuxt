<template>
    <div>
        <NuxtLink to="/" class="grid place-items-center h-24 !bg-white">
            <span class="text-2xl text-[var(--dc5)] font-extrabold">
                CloudMino
            </span>
        </NuxtLink>

        <div class="h-[calc(100vh-6rem)] overflow-y-auto pb-4">
            <div class="p-2 flex flex-col gap-2">
                <div v-for="link in links">
                    <div v-if="link.items?.length > 0">
                        <div
                            class="grid items-center hover:bg-gray-100 text-[var(--p-content-color)] py-3 px-4 rounded-lg cursor-pointer"
                            @click="toggleGroup(link)"
                        >
                            <div class="flex gap-2 items-center">
                                <i :class="link.icon" class="text-2xl"></i>
                                {{ link.name }}
                                <i
                                    :class="[
                                        'pi',
                                        link.isOpen
                                            ? 'pi-chevron-down'
                                            : 'pi-chevron-right',
                                    ]"
                                    class="text-sm ml-auto"
                                ></i>
                            </div>
                        </div>
                        <div v-if="link.isOpen" class="pl-6">
                            <NuxtLink
                                v-for="item in link.items"
                                :key="item.path"
                                :to="item.path"
                                class="block hover:bg-gray-200 text-[var(--p-content-color)] py-2 px-4 rounded-lg"
                            >
                                {{ item.name }}
                            </NuxtLink>
                        </div>
                    </div>
                    <a
                        v-else
                        href="javascript:;"
                        class="grid items-center hover:bg-gray-100 text-[var(--p-content-color)] py-3 px-4 rounded-lg"
                    >
                        <div class="flex gap-2 items-center">
                            <i :class="link.icon" class="text-2xl"></i>
                            {{ link.name }}
                        </div>
                    </a>
                </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { useSidebarItems } from "@/composables/useSidebarItems";

const route = useRoute();
const links = ref(useSidebarItems());

// Only one group may be open at a time.
const toggleGroup = (group) => {
    const willOpen = !group.isOpen;
    links.value.forEach((l) => (l.isOpen = false));
    group.isOpen = willOpen;
};

// Does the item's path match the current URL? "/" must match exactly;
// other paths also match their sub-pages (e.g. /purchase-orders/12).
const matchLength = (itemPath, currentPath) => {
    if (itemPath === currentPath) return itemPath.length;
    if (itemPath !== "/" && currentPath.startsWith(itemPath + "/"))
        return itemPath.length;
    return -1;
};

// Open the group that contains the best (longest) matching link.
const openActiveGroup = (currentPath) => {
    let best = null;
    let bestLen = -1;
    for (const group of links.value) {
        for (const item of group.items ?? []) {
            const len = matchLength(item.path, currentPath);
            if (len > bestLen) {
                bestLen = len;
                best = group;
            }
        }
    }
    if (!best) return;
    links.value.forEach((l) => (l.isOpen = l === best));
};

watch(() => route.path, openActiveGroup, { immediate: true });
</script>
<style scoped>
.router-link-exact-active {
    background-color: var(--color-gray-100);
}
</style>
