export const useCommandPalette = () => {
    const isOpen = useState("commandPaletteOpen", () => false);

    // ssr is disabled, so navigator is available here
    const shortcutLabel = /Mac|iPhone|iPad/.test(navigator.userAgent)
        ? "⌘K"
        : "Ctrl K";

    const open = () => {
        isOpen.value = true;
    };

    const close = () => {
        isOpen.value = false;
    };

    const toggle = () => {
        isOpen.value = !isOpen.value;
    };

    return { isOpen, shortcutLabel, open, close, toggle };
};
