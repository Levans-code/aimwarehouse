import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AIMHouseAuthLayout from '@/layouts/auth/aimhouse-auth-layout';
import { store } from '@/routes/password/confirm';
import { Form, Head } from '@inertiajs/react';

export default function ConfirmPassword() {
    return (
        <AIMHouseAuthLayout
            title="Confirm Password"
            description="Please confirm your password to continue"
        >
            <Head title="Confirm password" />

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label
                                htmlFor="password"
                                className="font-inter text-sm font-medium text-[#2C323F]"
                            >
                                Password
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Password"
                                autoComplete="current-password"
                                autoFocus
                                className="rounded-lg border-[#E2E4EB] font-inter focus:border-[#43D6F9] focus:ring-[#43D6F9]"
                            />

                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center">
                            <Button
                                className="w-full rounded-full bg-[#43D6F9] font-inter text-base font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-xl"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                {processing && <Spinner />}
                                Confirm password
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </AIMHouseAuthLayout>
    );
}
