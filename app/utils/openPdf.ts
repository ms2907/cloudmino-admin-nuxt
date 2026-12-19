export const openPdf = (data: BlobPart) => {
    const blob = new Blob([data], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
    // Release the object URL once the new tab has had time to load it
    setTimeout(() => URL.revokeObjectURL(url), 60000);
};
