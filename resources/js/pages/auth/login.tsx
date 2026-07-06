import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store } from '@/routes/login';
import { request } from '@/routes/password';
import { BookOpen, Lock, Mail } from 'lucide-react';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    return (
        <>
            <Head title="Masuk — Perpustakaan Digital" />
            <PasskeyVerify />

            <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                    <BookOpen className="h-7 w-7" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Selamat datang kembali</h1>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                    Masuk ke akun Perpustakaan Digital Anda
                </p>
            </div>

            {status && (
                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20 px-4 py-3 text-sm font-medium text-green-700 dark:text-green-400">
                    {status}
                </div>
            )}

            <Form
                action={store.url()} method={store().method as any}
                resetOnSuccess={['password']}
                className="flex flex-col gap-5"
            >
                {({ processing, errors }) => (
                    <>
                        {/* Email */}
                        <div className="space-y-1.5">
                            <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Alamat Email
                            </Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    className="pl-10 h-11 rounded-lg border-gray-300 dark:border-gray-700 focus:border-blue-500 focus:ring-blue-500/20"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Password
                                </Label>
                                {canResetPassword && (
                                    <TextLink href={request()} className="text-xs text-blue-600 hover:text-blue-700 dark:text-blue-400" tabIndex={5}>
                                        Lupa password?
                                    </TextLink>
                                )}
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={2}
                                    autoComplete="current-password"
                                    placeholder="Masukkan password Anda"
                                    className="pl-10 h-11 rounded-lg"
                                />
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        {/* Remember me */}
                        <div className="flex items-center gap-2.5">
                            <Checkbox id="remember" name="remember" tabIndex={3} />
                            <Label htmlFor="remember" className="text-sm text-gray-600 dark:text-gray-400 cursor-pointer">
                                Ingat saya di perangkat ini
                            </Label>
                        </div>

                        {/* Submit */}
                        <Button
                            type="submit"
                            className="mt-1 h-11 w-full rounded-lg bg-blue-600 text-base font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                            tabIndex={4}
                            disabled={processing}
                        >
                            {processing ? <Spinner className="mr-2" /> : null}
                            {processing ? 'Memproses...' : 'Masuk'}
                        </Button>

                        {/* Register link */}
                        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                            Belum punya akun?{' '}
                            <TextLink href={register()} tabIndex={6} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                Daftar gratis
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Login.layout = {
    title: 'Masuk ke Akun Anda',
    description: 'Masukkan email dan password untuk mengakses sistem perpustakaan',
};