// Mirrors common\helpers\BillingPeriod on the backend: a period starts on the service's anchor day (day of month of
// its start date), clamped to the month's length, e.g. a service started on Jan 31 bills Jan 31, Feb 28, Mar 31.

const pad = (n: number) => String(n).padStart(2, "0");

export const addMonthsAnchored = (date: string, months: number, anchorDay: number) => {
    const [year, month] = date.split("-").map(Number);
    const monthIndex = year * 12 + (month - 1) + months;
    const newYear = Math.floor(monthIndex / 12);
    const newMonth = (monthIndex % 12) + 1;
    const daysInMonth = new Date(Date.UTC(newYear, newMonth, 0)).getUTCDate();
    return `${newYear}-${pad(newMonth)}-${pad(Math.min(anchorDay, daysInMonth))}`;
};

/** Last day of the billing period of a recurring service that starts on periodStart (YYYY-MM-DD). */
export const billingPeriodEnd = (
    periodStart: string,
    serviceStartDate: string,
    intervalUnit: string,
    intervalCount: number,
) => {
    const months = intervalUnit === "year" ? 12 * intervalCount : intervalCount;
    const anchorDay = Number(serviceStartDate.split("-")[2]);
    const nextStart = addMonthsAnchored(periodStart, months, anchorDay);
    const end = new Date(nextStart + "T00:00:00Z");
    end.setUTCDate(end.getUTCDate() - 1);
    return end.toISOString().slice(0, 10);
};

export const intervalLabel = (intervalUnit: string | null, intervalCount: number | null) => {
    if (!intervalUnit) return "One time";
    if (intervalCount == 1) return intervalUnit === "year" ? "Yearly" : "Monthly";
    if (intervalUnit === "month" && intervalCount == 3) return "Quarterly";
    return `Every ${intervalCount} ${intervalUnit}s`;
};
