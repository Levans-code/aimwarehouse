// Components
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import AIMHouseAuthLayout from '@/layouts/auth/aimhouse-auth-layout';
import { logout } from '@/routes';
import { send } from '@/routes/verification';
import { Form, Head } from '@inertiajs/react';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <AIMHouseAuthLayout
            title="Verify Email"
            description="Check your inbox for the verification link"
        >
            <Head title="Email verification" />

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    A new verification link has been sent to the email address
                    you provided during registration.
                </div>
            )}

            <Form {...send.form()} className="space-y-6 text-center">
                {({ processing }) => (
                    <>
                        <Button
                            disabled={processing}
                            className="w-full rounded-full bg-[#43D6F9] font-inter text-base font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-xl"
                        >
                            {processing && <Spinner />}
                            Resend verification email
                        </Button>

                        <TextLink
                            href={logout()}
                            className="mx-auto block font-inter text-sm text-[#43D6F9] hover:underline"
                        >
                            Log out
                        </TextLink>
                    </>
                )}
            </Form>
        </AIMHouseAuthLayout>
    );
}
