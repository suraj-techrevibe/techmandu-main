import { ArrowRight, BadgeCheck, CalendarClock, Check, Clock, Gauge, Mail, Megaphone, MonitorSmartphone, PenTool, Settings2 } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '~/components/ds';
import { cn } from '~/lib/utils';
import { CtaBand, FaqSection, MarketingHero, Section, StepTimeline, Underlined, onNavyOutline } from './kit';

const IT_EMAIL = 'techmandusolutions@gmail.com';

const SERVICES = [
  {
    icon: PenTool,
    title: 'UI/UX Design',
    text: 'User-centric interfaces that combine aesthetics with usability. We craft intuitive flows and pixel-perfect designs to elevate your product.',
    image: '/about-uiux-img.png',
  },
  {
    icon: MonitorSmartphone,
    title: 'Web Development',
    text: 'Custom web applications built with modern tech. Scalable, performant, and tailored to your business requirements.',
    image: '/about-web-development.png',
    featured: true,
  },
  {
    icon: Megaphone,
    title: 'Digital Marketing',
    text: 'Data-driven strategies to grow your reach. SEO, content, and campaigns that connect you with the right audience.',
    image: '/about-digitial-marketing.png',
  },
];

const EXPERTISE = [
  { icon: BadgeCheck, title: 'Quality Delivery', items: ['On-time Delivery', 'Seamless', 'Secure', 'Extensive Support'] },
  { icon: Settings2, title: 'Tailored IT Solutions', items: ['Reliability', 'Availability', 'Serviceability', 'Durability'] },
  { icon: Gauge, title: 'Quality Results', items: ['Measurable Results', 'Optimization', 'Satisfaction', 'Innovation'] },
];

const FAQ = [
  {
    q: 'How can I contact the techmandu Team?',
    a: (
      <>
        You can reach us through our contact form on our website or by emailing us at{' '}
        <a href={`mailto:${IT_EMAIL}`} className="break-all font-medium text-brand-700 hover:underline">
          {IT_EMAIL}
        </a>
        . We typically respond within 24 hours.
      </>
    ),
  },
  {
    q: 'What services do you offer?',
    a: 'We specialize in UI/UX design, custom website development, e‑commerce solutions, digital marketing, and ongoing technical support tailored to your business needs.',
  },
  {
    q: 'Do you provide website maintenance services?',
    a: 'Yes. We offer ongoing maintenance plans that include content updates, security patches, performance optimizations, and regular backups to keep your website running smoothly.',
  },
  {
    q: 'How long does it take to design and develop a website?',
    a: 'Timelines vary depending on project scope, but most standard business websites are completed within 3–6 weeks from kickoff to launch.',
  },
  {
    q: 'Do you require a deposit for projects?',
    a: 'Yes. To secure your project in our schedule, we typically require a 40–50% upfront deposit, with the remaining balance due upon completion and approval.',
  },
];

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] animate-rise pb-6 pl-4 sm:pl-0">
      <div className="relative aspect-[4/3] overflow-hidden rounded-sheet shadow-e4 ring-1 ring-white/10">
        <img src="/heroService.jpg" alt="IT Solutions" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" aria-hidden="true" />
      </div>
      <div className="absolute -bottom-1 left-0 flex items-center gap-3 rounded-card bg-white p-3 pr-4 text-ink-900 shadow-e3 sm:-left-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-flame-50 text-flame-600">
          <CalendarClock className="h-5 w-5" aria-hidden="true" />
        </span>
        <span>
          <span className="ds-tabular block text-body font-semibold">3–6 weeks</span>
          <span className="block text-small text-ink-500">Most business websites</span>
        </span>
      </div>
      <div className="absolute -top-4 right-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 text-small font-semibold text-ink-900 shadow-e3 sm:-right-4">
        <Clock className="h-4 w-4 text-brand-700" aria-hidden="true" />
        Reply within 24 hours
      </div>
    </div>
  );
}

export function ITSolutionsPage() {
  return (
    <div className="bg-white font-text text-ink-900 antialiased">
      <MarketingHero
        id="it-grid"
        pill={{ tag: 'IT', text: 'TechMandu IT Solutions' }}
        title={
          <>
            Your one-stop shop for <Underlined>digital identity,</Underlined> verification &amp; cutting-edge technology.
          </>
        }
        lede="Design, development, marketing and ongoing support for businesses that want to grow online."
        actions={
          <>
            <Button asChild size="lg" variant="flame">
              <Link to="/contact">
                Book a Session
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={onNavyOutline}>
              <a href="#services">Our services</a>
            </Button>
          </>
        }
        aside={<HeroVisual />}
      />

      {/* About */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <p className="text-micro uppercase text-flame-600">About us</p>
            <h2 className="mt-1.5 font-display text-display-lg text-ink-950">A trusted partner in digital technology</h2>
            <p className="mt-4 max-w-xl text-body-lg text-ink-600">
              techmandu is a forward-thinking digital solutions provider dedicated to helping businesses and individuals navigate the
              ever-evolving online landscape. With a commitment to delivering cutting-edge web services, innovative design, and
              unparalleled customer support, we have established ourselves as a trusted partner in the world of digital technology.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="primary">
                <Link to="/contact">
                  Get in touch
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/">Explore more</Link>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <img src="/itService-About.jpg" alt="Top IT Support" loading="lazy" className="col-span-3 aspect-[16/7] w-full rounded-card object-cover" />
            <img src="/itService-Img.png" alt="Global Services" loading="lazy" className="aspect-square w-full rounded-card object-cover" />
            <img src="/ItServiceIng.jpg" alt="Mobile Tech" loading="lazy" className="aspect-square w-full rounded-card object-cover" />
            <img src="/iTservice-Img.jpg" alt="Coding" loading="lazy" className="aspect-square w-full rounded-card object-cover" />
          </div>
        </div>
      </section>

      {/* Services */}
      <Section id="services" eyebrow="Services" title="The services we offer for you" tone="tint" center>
        <ul className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {SERVICES.map((s) => (
            <li
              key={s.title}
              className={cn(
                'group/svc relative flex flex-col overflow-hidden rounded-sheet p-6 transition-[transform,box-shadow] duration-slow ease-out-expo hover:-translate-y-1 sm:p-8',
                s.featured ? 'bg-brand-950 text-white shadow-e3 hover:shadow-e4' : 'bg-white shadow-e1 ring-1 ring-ink-100 hover:shadow-e3',
              )}
            >
              {s.featured && <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-flame-600/30 blur-[70px]" aria-hidden="true" />}
              <div
                className={cn(
                  'relative flex aspect-[4/3] items-center justify-center rounded-card',
                  s.featured ? 'bg-white/5' : 'bg-gradient-to-br from-brand-50 to-flame-50',
                )}
              >
                <img
                  src={s.image}
                  alt=""
                  loading="lazy"
                  className="max-h-[78%] w-auto object-contain transition-transform duration-slower ease-out-expo group-hover/svc:-rotate-2 group-hover/svc:scale-105"
                />
              </div>
              <div className="relative mt-6 flex items-center gap-3">
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px]',
                    s.featured ? 'bg-flame-600 text-white' : 'bg-brand-50 text-brand-700',
                  )}
                >
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className={cn('font-display text-title-lg', s.featured ? 'text-white' : 'text-ink-950')}>{s.title}</h3>
              </div>
              <p className={cn('relative mt-3 text-body', s.featured ? 'text-brand-100' : 'text-ink-600')}>{s.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Why choose us */}
      <section className="bg-white py-16 sm:py-24">
        <div className="container grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <p className="text-micro uppercase text-flame-600">Why choose us</p>
            <h2 className="mt-1.5 font-display text-display-lg text-ink-950">Why businesses trust our IT expertise</h2>
            <p className="mt-4 max-w-md text-body-lg text-ink-600">
              techmandu delivers smart, reliable IT solutions tailored to drive your business forward with innovation and efficiency.
            </p>
            <Button asChild size="lg" variant="flame" className="mt-8">
              <Link to="/contact">
                Get in touch
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <img
              src="/ItServiceExpertiseImg.jpg"
              alt="IT Expertise Team"
              loading="lazy"
              className="mt-10 aspect-[3/2] w-full rounded-sheet object-cover shadow-e3"
            />
          </div>
          <ul className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1 lg:gap-5">
            {EXPERTISE.map((e) => (
              <li
                key={e.title}
                className="group/exp rounded-card bg-white p-6 shadow-e1 ring-1 ring-ink-100 transition-[transform,box-shadow] duration-slow ease-out-expo hover:-translate-y-0.5 hover:shadow-e3 sm:p-7"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-flame-50 text-flame-600 transition-[transform,background-color,color] duration-slow ease-spring group-hover/exp:-rotate-6 group-hover/exp:bg-flame-600 group-hover/exp:text-white">
                    <e.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-title-lg text-ink-950">{e.title}</h3>
                </div>
                <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 min-[420px]:grid-cols-2">
                  {e.items.map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-body text-ink-700">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600">
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Process, built from the FAQ facts */}
      <Section eyebrow="How we work" title="From first message to launch" tone="tint">
        <StepTimeline
          steps={[
            { title: 'Tell us what you need', text: 'Use our contact form or email us. We typically respond within 24 hours.' },
            { title: 'Secure your slot', text: 'A 40–50% upfront deposit books your project in our schedule.' },
            { title: 'Design and build', text: 'Most standard business websites go from kickoff to launch in 3–6 weeks.' },
            { title: 'Launch and maintain', text: 'Maintenance plans cover updates, security patches, performance and backups.' },
          ]}
        />
      </Section>

      <FaqSection
        items={FAQ}
        lede="Find quick answers to the most common questions our clients ask about working with techmandu."
        aside={
          <a
            href={`mailto:${IT_EMAIL}`}
            className="group/mail inline-flex max-w-full items-center gap-3 rounded-card bg-ink-25 p-4 pr-5 ring-1 ring-ink-100 transition-[box-shadow] duration-base hover:shadow-e2"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white">
              <Mail className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-small text-ink-500">Email the team</span>
              <span className="block truncate text-body font-semibold text-ink-950">{IT_EMAIL}</span>
            </span>
          </a>
        }
      />

      <CtaBand
        eyebrow="Are you ready?"
        title="Start your IT journey with us today."
        lede="Get expert guidance and reliable services to move your business forward."
        actions={
          <>
            <Button asChild size="lg" variant="flame">
              <Link to="/contact">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={onNavyOutline}>
              <a href={`mailto:${IT_EMAIL}`}>Email us</a>
            </Button>
          </>
        }
      />
    </div>
  );
}
