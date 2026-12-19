export const useSidebarItems = () => {
    return [
        {
            name: "Dashboard",
            icon: "pi pi-desktop",
            isOpen: false,
            items: [{ name: "Dashboard", path: "/", keywords: ["home"] }],
        },
        {
            name: "Customers",
            icon: "pi pi-users",
            isOpen: false,
            items: [
                { name: "Customers", path: "/customers", keywords: ["clients"] },
            ],
        },
        {
            name: "Billing",
            icon: "pi pi-receipt",
            isOpen: false,
            items: [
                { name: "Invoices", path: "/invoices", keywords: ["bills", "drafts"] },
                {
                    name: "Unpaid Invoices",
                    path: "/invoices/unpaid",
                    keywords: ["due", "overdue", "receivables"],
                },
                {
                    name: "Customer Payments",
                    path: "/customer-payments",
                    keywords: ["payments"],
                },
            ],
        },
        {
            name: "Administration",
            icon: "pi pi-shield",
            isOpen: false,
            items: [
                { name: "Users", path: "/users", keywords: ["accounts"] },
                {
                    name: "Permissions",
                    path: "/permissions",
                    keywords: ["groups", "roles", "access"],
                },
                {
                    name: "Company Profiles",
                    path: "/company-profiles",
                    keywords: ["companies", "logos", "invoice header", "branding"],
                },
            ],
        },
        {
            name: "Account",
            icon: "pi pi-user",
            isOpen: false,
            items: [{ name: "Profile", path: "/profile" }],
        },
    ];
};
