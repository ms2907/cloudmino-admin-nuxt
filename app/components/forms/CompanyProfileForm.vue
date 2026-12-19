<template>
    <form @submit.prevent="submit">
        <div class="mb-4 grid sm:grid-cols-3 gap-4">
            <div>
                <label class="mb-2 block required">Code</label>
                <InputText
                    fluid
                    :maxlength="50"
                    placeholder="e.g. msapps"
                    v-model="newRecord.code"
                />
            </div>
            <div class="sm:col-span-2">
                <label class="mb-2 block">Logo</label>
                <Select
                    fluid
                    showClear
                    placeholder="No logo: the name is shown instead"
                    :options="logoFiles"
                    v-model="newRecord.logoPath"
                />
            </div>
        </div>

        <Divider align="left"><span class="text-sm text-slate-500">Shown on the invoice</span></Divider>

        <!-- English on the left, its Arabic version (used for Arabic prints when filled) on the right -->
        <div class="mb-4 grid sm:grid-cols-2 gap-4">
            <div>
                <label class="mb-2 block required">Company Name</label>
                <InputText autofocus fluid :maxlength="255" v-model="newRecord.companyName" />
            </div>
            <div>
                <label class="mb-2 block">Company Name (Arabic)</label>
                <InputText fluid dir="rtl" :maxlength="255" v-model="newRecord.companyNameAr" />
            </div>
            <div>
                <label class="mb-2 block">Address</label>
                <Textarea fluid autoResize rows="2" v-model="newRecord.companyAddress" />
            </div>
            <div>
                <label class="mb-2 block">Address (Arabic)</label>
                <Textarea fluid autoResize rows="2" dir="rtl" v-model="newRecord.companyAddressAr" />
            </div>
            <div>
                <label class="mb-2 block">City</label>
                <InputText fluid :maxlength="100" v-model="newRecord.city" />
            </div>
            <div>
                <label class="mb-2 block">City (Arabic)</label>
                <InputText fluid dir="rtl" :maxlength="100" v-model="newRecord.cityAr" />
            </div>
            <div>
                <label class="mb-2 block">Country</label>
                <InputText fluid :maxlength="100" v-model="newRecord.country" />
            </div>
            <div>
                <label class="mb-2 block">Country (Arabic)</label>
                <InputText fluid dir="rtl" :maxlength="100" v-model="newRecord.countryAr" />
            </div>
        </div>

        <div class="mb-4 grid sm:grid-cols-3 gap-4">
            <div>
                <label class="mb-2 block">Email</label>
                <InputText fluid type="email" :maxlength="255" v-model="newRecord.email" />
            </div>
            <div>
                <label class="mb-2 block">Phone</label>
                <InputText fluid :maxlength="50" v-model="newRecord.phone" />
            </div>
            <div>
                <label class="mb-2 block">Website</label>
                <InputText fluid :maxlength="255" v-model="newRecord.website" />
            </div>
        </div>
        <div class="mb-4 grid sm:grid-cols-2 gap-4">
            <div>
                <label class="mb-2 block">Tax Number</label>
                <InputText fluid :maxlength="50" v-model="newRecord.taxNumber" />
            </div>
            <div>
                <label class="mb-2 block">Commercial Register</label>
                <InputText fluid :maxlength="50" v-model="newRecord.commercialRegister" />
            </div>
        </div>

        <div>
            <Button
                type="submit"
                label="Submit"
                icon="pi pi-check"
                :loading="request?.isLoading"
            />
        </div>
    </form>
</template>

<script setup>
onBeforeMount(() => {
    if (props.record) {
        for (const field of Object.keys(newRecord.value)) {
            newRecord.value[field] = props.record[field] ?? null;
        }
    }
});

const props = defineProps({
    record: {
        type: Object,
    },
    // Paths of the logo files in common/assets, from get_company_profiles
    logoFiles: {
        type: Array,
        default: () => [],
    },
});

const toast = useToast();
const emit = defineEmits(["recordSaved"]);
const emptyRecord = () => ({
    code: null,
    logoPath: null,
    companyName: null,
    companyNameAr: null,
    companyAddress: null,
    companyAddressAr: null,
    city: null,
    cityAr: null,
    country: null,
    countryAr: null,
    email: null,
    phone: null,
    website: null,
    taxNumber: null,
    commercialRegister: null,
});
const newRecord = ref(emptyRecord());
const request = ref();

const submit = () => {
    if (!newRecord.value.code || !newRecord.value.companyName) {
        return toast.add({
            severity: "error",
            summary: "Code and company name are required",
            life: 3000,
        });
    }

    if (props.record) {
        request.value = useCustomAxios("update_company_profile", {
            id: props.record.id,
            ...newRecord.value,
        });
    } else {
        request.value = useCustomAxios("add_company_profile", newRecord.value);
    }
};

watch(
    () => request.value?.isFinished,
    () => {
        if (request.value?.isFinished && !request.value?.error) {
            emit("recordSaved", request.value?.data?.id);
            if (!props.record) {
                newRecord.value = emptyRecord();
            }
        }
    },
);
</script>
