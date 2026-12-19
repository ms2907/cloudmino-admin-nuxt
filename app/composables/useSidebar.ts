export const useSidebar = () => {
    // ssr is disabled, so window is available here
    const isOpen = useState("sidebarOpen", () => window.innerWidth >= 640);

    const toggle = () => {
        isOpen.value = !isOpen.value;
    };

    const close = () => {
        isOpen.value = false;
    };

    return { isOpen, toggle, close };
};
