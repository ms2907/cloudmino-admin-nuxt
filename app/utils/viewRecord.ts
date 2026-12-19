export const viewRecord = (route: string, key: string, value: any) => {
    const record = useState(key);
    record.value = value;
    return navigateTo(route);
};
