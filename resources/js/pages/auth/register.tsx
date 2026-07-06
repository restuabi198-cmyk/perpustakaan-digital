import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';
import { BookOpen, Mail, User, Lock, CheckCircle2 } from 'lucide-react';

export default function Register() {
    return (
        <>
            <Head title="Daftar — Perpustakaan Digital" />

            <div className="mb-8 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                    <BookOpen className="h-7 w-7" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Buat akun gratis</h1>
                <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">
                    Bergabung dan akses ribuan koleksi buku digital
                </p>
            </div>

            {/* Benefits */}
            <div className="mb-6 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900 p-4">
                <div className="grid grid-cols-1 gap-2">
                    {['Akses 24.000+ judul buku', 'Pinjam buku kapan saja', 'Baca PDF & ePub online'].map(b => (
                        <div key={b} className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-blue-500" />
                            {b}
                        </div>
                    ))}
                </div>
            </div>

            <Form
                action={store.url()} method={store().method as any}
                className="flex flex-col gap-4"
            >
                {({ processing, errors }) => (
                    <>
                        {/* Name */}
                        <div className="space-y-1.5">
                            <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Nama Lengkap
                            </Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                    id="name"
                                    type="text"
                                    name="name"
                                    required
                                    autoFocus
                                    tabIndex={1}
                                    autoComplete="name"
                                    placeholder="Nama lengkap Anda"
                                    className="pl-10 h-11 rounded-lg"
                                />
                            </div>
                            <InputError message={errors.name} />
                        </div>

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
                                    tabIndex={2}
                                    autoComplete="email"
                                    placeholder="nama@email.com"
                                    className="pl-10 h-11 rounded-lg"
                                />
                            </div>
                            <InputError message={errors.email} />
                        </div>

                        {/* Password */}
                        <div className="space-y-1.5">
                            <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Password
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    required
                                    tabIndex={3}
                                    autoComplete="new-password"
                                    placeholder="Minimal 8 karakter"
                                    className="pl-10 h-11 rounded-lg"
                                />
                            </div>
                            <InputError message={errors.password} />
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-1.5">
                            <Label htmlFor="password_confirmation" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Konfirmasi Password
                            </Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    required
                                    tabIndex={4}
                                    autoComplete="new-password"
                                    placeholder="Ulangi password Anda"
                                    className="pl-10 h-11 rounded-lg"
                                />
                            </div>
                            <InputError message={errors.password_confirmation} />
                        </div>

                        {/* Submit */}
                        <Button
                            type="submit"
                            className="mt-1 h-11 w-full rounded-lg bg-blue-600 text-base font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                            tabIndex={5}
                            disabled={processing}
                        >
                            {processing ? <Spinner className="mr-2" /> : null}
                            {processing ? 'Membuat akun...' : 'Buat Akun Gratis'}
                        </Button>

                        <p className="text-center text-xs text-gray-400 dark:text-gray-500">
                            Dengan mendaftar, Anda menyetujui{' '}
                            <a href="#" className="underline hover:text-gray-600">Ketentuan Layanan</a> dan{' '}
                            <a href="#" className="underline hover:text-gray-600">Kebijakan Privasi</a> kami.
                        </p>

                        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                            Sudah punya akun?{' '}
                            <TextLink href={login()} tabIndex={6} className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                Masuk di sini
                            </TextLink>
                        </p>
                    </>
                )}
            </Form>
        </>
    );
}

Register.layout = {
    title: 'Buat Akun Baru',
    description: 'Daftar dan nikmati akses ribuan koleksi buku digital perpustakaan kami',
};