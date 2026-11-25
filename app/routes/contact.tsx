import { ActionFunctionArgs, data } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { createContact } from '~/providers/channel/channel';

import { useFetcher, type MetaFunction } from 'react-router';
import { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Alert, Button, Input, Textarea } from '~/components/ds';
import { PageHeader, Surface } from '~/components/pagoda/page';
import { APP_META_TITLE } from '~/constants';

export const meta: MetaFunction = () => [
    { title: `Contact us - ${APP_META_TITLE}` },
    { name: 'description', content: 'Questions about an order or a product? Call, email or message the TechMandu team in Kathmandu.' },
];

export async function action({ request }: ActionFunctionArgs) {
    const formData = await request.formData();
    const name = formData.get('name') as string;
    const phone = formData.get('phone') as string;
    const email = formData.get('email') as string;
    const subject = formData.get('subject') as string;
    const message = formData.get('message') as string;

    // Basic validation
    if (!name || !email || !phone || !subject || !message) {
        return { error: 'Please fill in all required fields.' };
    }

    try {
        const response = await createContact({
            name,
            phone,
            emailAddress: email,
            subject,
            message,
        }, { request })

        return data({ success: true, data: response });
    } catch (error) {
        console.error('Error in action:', error);
        if (error instanceof Error) {
            return data(
                { success: false, error: error.message || 'Unknown error' },
                { status: 500 },
            );
        }
        return data(
            { success: false, error: 'Unknown error' },
            { status: 500 },
        );
    }

}

const channels = [
    { icon: Phone, label: 'Call us', value: '+977 982-5284717', href: 'tel:+9779825284717' },
    { icon: Mail, label: 'Email', value: 'inquiry@techmandu.com.np', href: 'mailto:inquiry@techmandu.com.np' },
    { icon: MapPin, label: 'Visit', value: 'Maharajgunj, Kathmandu, Nepal', href: 'https://maps.google.com/?q=Maharajgunj,+Kathmandu' },
];

export default function ContactPage() {
    const fetcher = useFetcher<typeof action>();
    const formRef = useRef<HTMLFormElement | null>(null);
    const busy = fetcher.state !== 'idle';
    const result = fetcher.state === 'idle' ? fetcher.data : undefined;
    const sent = !!result && 'success' in result && result.success;
    const error = result && 'error' in result ? result.error : undefined;

    useEffect(() => {
        if (sent) formRef.current?.reset();
    }, [sent]);

    return (
        <div className="font-text text-ink-900 antialiased">
            <PageHeader
                crumbs={[{ label: 'Contact' }]}
                eyebrow="We're here to help"
                title="Contact us"
                lede="Questions about an order, a product or a bulk quote? Send us a note and we'll get back to you."
            />
            <div className="container grid items-start gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
                <Surface>
                    <h2 className="font-display text-title-lg text-ink-950">Send a message</h2>
                    <fetcher.Form ref={formRef} method="post" className="mt-6 grid gap-5 sm:grid-cols-2">
                        <Input label="Name" name="name" autoComplete="name" required fieldClassName="sm:col-span-2" />
                        <Input label="Phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required />
                        <Input label="Email" name="email" type="email" autoComplete="email" required />
                        <Input label="Subject" name="subject" required fieldClassName="sm:col-span-2" />
                        <Textarea label="Message" name="message" rows={6} maxLength={2000} showCount={false} required fieldClassName="sm:col-span-2" />
                        <div className="space-y-4 sm:col-span-2">
                            {sent && (
                                <Alert tone="success" title="Message sent">
                                    Thanks for reaching out. We'll get back to you soon.
                                </Alert>
                            )}
                            {error && (
                                <Alert tone="danger" title="We couldn't send your message">
                                    {error}
                                </Alert>
                            )}
                            <Button type="submit" size="lg" loading={busy} className="w-full sm:w-auto">
                                Send message
                            </Button>
                        </div>
                    </fetcher.Form>
                </Surface>

                <aside className="space-y-4 lg:sticky lg:top-28">
                    <div className="relative overflow-hidden rounded-card bg-brand-950 p-6 text-white sm:p-8">
                        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_70%_at_100%_0%,theme(colors.flame.500/0.3),transparent_60%)]" />
                        <h2 className="relative font-display text-title-lg">Let&rsquo;s keep in touch</h2>
                        <p className="relative mt-2 text-body text-brand-100">We would love to hear from you. Reach us whichever way suits you.</p>
                        <ul className="relative mt-6 space-y-3">
                            {channels.map(({ icon: Icon, label, value, href }) => (
                                <li key={label}>
                                    <a
                                        href={href}
                                        target={href.startsWith('http') ? '_blank' : undefined}
                                        rel={href.startsWith('http') ? 'noreferrer' : undefined}
                                        className="group/ch flex items-center gap-4 rounded-control bg-white/5 p-3 ring-1 ring-white/10 transition-[background-color,transform] duration-base ease-out-expo hover:-translate-y-0.5 hover:bg-white/10"
                                    >
                                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-flame-300">
                                            <Icon className="h-5 w-5" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-micro uppercase text-brand-200">{label}</span>
                                            <span className="block truncate text-body font-semibold">{value}</span>
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex items-start gap-3 rounded-card bg-ink-25 p-5 ring-1 ring-ink-100">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-600" />
                        <p className="text-small text-ink-600">
                            Checking on an order? <a href="/track-order" className="font-semibold text-brand-700 hover:underline">Track it here</a> with your order code.
                        </p>
                    </div>
                </aside>
            </div>
        </div>
    );
}
