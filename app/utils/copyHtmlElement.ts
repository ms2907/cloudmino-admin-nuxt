export const copyHtmlElement = (elementID: string) => {
    const { $toast } = useNuxtApp();

    var element = document.getElementById(elementID);
    var body = document.body,
        range,
        sel;
    if (document.createRange && window.getSelection) {
        range = document.createRange();
        sel = window.getSelection();
        sel.removeAllRanges();
        try {
            range.selectNodeContents(element);
            sel.addRange(range);
        } catch (e) {
            range.selectNode(element);
            sel.addRange(range);
        }
        document.execCommand("copy");
    } else if (body.createTextRange) {
        range = body.createTextRange();
        range.moveToElementText(element);
        range.select();
        range.execCommand("Copy");
    }
    sel.removeAllRanges();

    $toast.add({
        severity: "success",
        summary: t("Copied", "تم النسخ"),
        life: 5000,
    });
};
