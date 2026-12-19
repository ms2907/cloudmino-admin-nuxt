<template>
    <Dialog
        v-model:visible="isOpen"
        modal
        dismissableMask
        position="top"
        :showHeader="false"
        :draggable="false"
        class="print:hidden w-[min(40rem,calc(100vw-2rem))]"
        :pt="{ content: { class: '!p-0' } }"
        @show="onShow"
        @hide="query = ''"
    >
        <div @keydown="onKeydown">
            <div class="flex items-center gap-3 px-4 border-b border-gray-200">
                <i class="pi pi-search text-gray-400"></i>
                <input
                    ref="inputRef"
                    v-model="query"
                    type="text"
                    role="combobox"
                    aria-label="Search pages and actions"
                    aria-controls="command-palette-list"
                    :aria-expanded="true"
                    :aria-activedescendant="
                        results.length ? `command-palette-item-${activeIndex}` : undefined
                    "
                    placeholder="Go to a page or run an action…"
                    class="flex-1 py-4 bg-transparent outline-none text-[var(--p-content-color)]"
                />
                <kbd class="text-xs text-gray-400 border border-gray-200 rounded px-1.5 py-0.5">
                    Esc
                </kbd>
            </div>

            <ul
                id="command-palette-list"
                ref="listRef"
                role="listbox"
                class="max-h-[60vh] overflow-y-auto p-2"
            >
                <template
                    v-for="(result, index) in results"
                    :key="`${result.section}:${result.entry.id}`"
                >
                    <li
                        v-if="
                            result.section &&
                            (index === 0 || results[index - 1].section !== result.section)
                        "
                        role="presentation"
                        class="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide text-gray-400"
                    >
                        {{ result.section }}
                    </li>
                    <li
                        :id="`command-palette-item-${index}`"
                        role="option"
                        :aria-selected="index === activeIndex"
                        :data-active="index === activeIndex"
                        class="flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer text-[var(--p-content-color)]"
                        :class="{ 'bg-gray-100': index === activeIndex }"
                        @mousemove="activeIndex = index"
                        @click="run(result.entry, $event.ctrlKey || $event.metaKey)"
                    >
                        <i :class="result.entry.icon" class="text-gray-500"></i>
                        <span class="flex-1 truncate">
                            <span v-if="result.entry.group" class="text-gray-400">
                                {{ result.entry.group }} ›
                            </span>
                            {{ result.entry.name }}
                        </span>
                        <span v-if="index === activeIndex" class="text-xs text-gray-400">↵</span>
                    </li>
                </template>

                <li v-if="!results.length" class="px-3 py-8 text-center text-gray-400">
                    No matches for “{{ query }}”
                </li>
            </ul>

            <div
                class="hidden sm:flex gap-4 px-4 py-2 border-t border-gray-200 text-xs text-gray-400"
            >
                <span>↑↓ navigate</span>
                <span>↵ open</span>
                <span>Ctrl+↵ new tab</span>
                <span>Esc close</span>
            </div>
        </div>
    </Dialog>
</template>

<script setup>
const MAX_RECENT = 6;

const router = useRouter();
const route = useRoute();
const { isOpen, toggle, close } = useCommandPalette();
const { toggle: toggleSidebar } = useSidebar();

// pages come straight from the sidebar so the two never drift apart
const pages = useSidebarItems().flatMap((group) =>
    group.items.map((item) => ({
        id: item.path,
        name: item.name,
        group: group.name,
        icon: group.icon,
        keywords: item.keywords ?? [],
        path: item.path,
    }))
);

const actions = [
    {
        id: "action:toggle-sidebar",
        name: "Toggle sidebar",
        icon: "pi pi-bars",
        keywords: ["menu"],
        run: toggleSidebar,
    },
    {
        id: "action:logout",
        name: "Logout",
        icon: "pi pi-sign-out",
        keywords: ["sign out"],
        path: "/auth/logout",
    },
];

const entries = [...pages, ...actions];

// recently visited pages
const recentPaths = useLocalStorage("command-palette:recent", []);
watch(
    () => route.path,
    (path) => {
        if (!pages.some((page) => page.path === path)) return;
        recentPaths.value = [
            path,
            ...recentPaths.value.filter((p) => p !== path),
        ].slice(0, MAX_RECENT);
    },
    { immediate: true }
);

// search
const query = ref("");
const activeIndex = ref(0);

const isSubsequence = (needle, haystack) => {
    let i = 0;
    for (const char of haystack) {
        if (char === needle[i]) i++;
    }
    return i === needle.length;
};

const score = (entry, q) => {
    const name = entry.name.toLowerCase();
    const keywords = entry.keywords.map((k) => k.toLowerCase());
    const haystack = [entry.group ?? "", name, ...keywords].join(" ").toLowerCase();

    if (keywords.includes(q)) return 100;
    if (name.startsWith(q)) return 80;
    if (name.split(/\s+/).some((word) => word.startsWith(q))) return 70;
    if (name.includes(q)) return 60;
    if (q.split(/\s+/).every((token) => haystack.includes(token))) return 50;
    if (isSubsequence(q.replace(/\s+/g, ""), name.replace(/\s+/g, ""))) return 20;
    return 0;
};

const results = computed(() => {
    const q = query.value.trim().toLowerCase();

    if (!q) {
        const recent = recentPaths.value
            .filter((path) => path !== route.path)
            .map((path) => pages.find((page) => page.path === path))
            .filter(Boolean)
            .map((entry) => ({ entry, section: "Recent" }));

        return [
            ...recent,
            ...pages.map((entry) => ({ entry, section: "Pages" })),
            ...actions.map((entry) => ({ entry, section: "Actions" })),
        ];
    }

    // sort is stable, so ties keep the sidebar order
    return entries
        .map((entry) => ({ entry, score: score(entry, q) }))
        .filter((result) => result.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ entry }) => ({ entry, section: null }));
});

watch(query, () => {
    activeIndex.value = 0;
});

// keyboard handling
const inputRef = ref();
const listRef = ref();

const onShow = () => {
    activeIndex.value = 0;
    nextTick(() => inputRef.value?.focus());
};

const scrollActiveIntoView = () => {
    nextTick(() => {
        listRef.value
            ?.querySelector('[data-active="true"]')
            ?.scrollIntoView({ block: "nearest" });
    });
};

const move = (delta) => {
    const count = results.value.length;
    if (!count) return;
    activeIndex.value = (activeIndex.value + delta + count) % count;
    scrollActiveIntoView();
};

const onKeydown = (event) => {
    if (event.key === "ArrowDown") {
        event.preventDefault();
        move(1);
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        move(-1);
    } else if (event.key === "Enter") {
        event.preventDefault();
        const result = results.value[activeIndex.value];
        if (result) run(result.entry, event.ctrlKey || event.metaKey);
    }
};

const run = (entry, newTab = false) => {
    close();
    if (entry.run) {
        entry.run();
    } else if (newTab) {
        window.open(router.resolve(entry.path).href, "_blank");
    } else {
        navigateTo(entry.path);
    }
};

// global Ctrl/⌘+K shortcut
useEventListener(window, "keydown", (event) => {
    if (
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "k"
    ) {
        // Quill uses Ctrl+K to insert links, so leave it alone inside the editor
        if (event.target?.closest?.(".ql-editor")) return;
        event.preventDefault();
        toggle();
    }
});
</script>
