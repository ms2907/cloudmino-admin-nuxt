// Display helpers for amounts. Totals shown before saving are previews: the backend computes the stored amounts.

const toCents = (value: any) => Math.round(Number(value || 0) * 100);

export const formatMoney = (value: any, currency?: string | null) => {
    if (value === null || value === undefined || value === "") return "";
    const formatted = Number(value).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
    return currency ? `${formatted} ${currency}` : formatted;
};

/** ROUND(quantity * unitPrice, 2) */
export const lineAmount = (quantity: any, unitPrice: any) =>
    Math.round((toCents(quantity) * toCents(unitPrice)) / 100) / 100;

/** ROUND(amount * rate / 100, 2) */
export const percentOf = (amount: any, rate: any) =>
    Math.round((toCents(amount) * toCents(rate)) / 10000) / 100;
