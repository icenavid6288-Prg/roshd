import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import ExecutiveSpecsEditor from '@/Components/Admin/ExecutiveSpecsEditor';

export default function AdminExecutiveSpecsIndex() {
    return (
        <>
            <Head title="مشخصات اجرایی دوره و راه‌های تماس رسمی · مدیریت" />
            <ExecutiveSpecsEditor />
        </>
    );
}

AdminExecutiveSpecsIndex.layout = (page: ReactNode) => (
    <AdminLayout title="مشخصات اجرایی و تماس">{page}</AdminLayout>
);
