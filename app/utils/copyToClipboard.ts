export const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
        const { $toast } = useNuxtApp();
        $toast.add({
            severity: "success",
            summary: "Copied to clipboard",
            life: 3000,
        });
    });
};
