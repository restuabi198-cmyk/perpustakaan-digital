import AuthSimpleLayout from '@/layouts/auth/auth-simple-layout';
import type { PropsWithChildren } from 'react';

export default function AuthLayout({
    children,
    title,
    description,
    ...props
}: PropsWithChildren<{ title?: string; description?: string }>) {
    return (
        <AuthSimpleLayout title={title} description={description} {...props}>
            {children}
        </AuthSimpleLayout>
    );
}