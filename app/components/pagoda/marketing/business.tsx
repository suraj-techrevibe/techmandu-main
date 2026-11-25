import { ArrowRight, BadgePercent, Briefcase, Mail, Sofa, Laptop, NotebookPen, Truck, Zap } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '~/components/ds';
import BusinessHero from '~/assets/images/business_hero.png';
import { CtaBand, FaqSection, FeatureGrid, MarketingHero, Section, StepTimeline, Underlined, onNavyOutline } from './kit';

const FAQ = [
  {
    q: 'How do business accounts for small businesses work at Techmandu?',
    a: "A business account gives small businesses access to exclusive pricing on a wide range of products, and automatic 5% savings. It's designed to help small businesses manage their office supply needs efficiently and affordably.",
  },
  {
    q: 'Are there any fees to create an Techmandu for Business account?',
    a: 'No, creating a Techmandu for Business account is completely free. We want to support businesses by providing value without any upfront costs.',
  },
  {
    q: 'What are the benefits of using Techmandu for corporate purchasing?',
    a: 'Benefits include tax-exempt purchasing for eligible organizations, multi-user accounts for teams, spend tracking tools, and dedicated account management support for high-volume needs.',
  },
  {
    q: 'What types of products are included in exclusive prices for businesses?',
    a: 'Exclusive pricing covers essential categories like laptops, office furniture, networking equipment, stationary, and bulk technology accessories.',
  },
];

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[460px] animate-rise">
      <div className="relative aspect-square overflow-hidden rounded-sheet shadow-e4 ring-1 ring-white/10">
        <img src={BusinessHero} alt="Techmandu for Business" className="h-full w-full object-cover" />
      </div>
      <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-card bg-white p-3 pr-5 text-ink-900 shadow-e3 sm:-left-8">
        <span className="ds-tabular flex h-12 w-12 items-center justify-center rounded-full bg-flame-600 font-display text-title text-white">5%</span>
        <span>
          <span className="block text-body font-semibold">Automatic savings</span>
          <span className="block text-small text-ink-500">On business essentials</span>
        </span>
      </div>
    </div>
  );
}

export function BusinessPage() {
  return (
    <div className="bg-white font-text text-ink-900 antialiased">
      <MarketingHero
        id="biz-grid"
        pill={{ tag: 'Business', text: 'Free to join, no upfront costs' }}
        title={
          <>
            Techmandu <Underlined>for business</Underlined>
          </>
        }
        lede="We have taken a big leap by changing our main processes and products."
        actions={
          <>
            <Button asChild size="lg" variant="flame">
              <Link to="/sign-in">
                Log in to shop
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={onNavyOutline}>
              <Link to="/sign-up">Create an account</Link>
            </Button>
          </>
        }
        aside={<HeroVisual />}
      />

      <Section
        eyebrow="What is TechMandu for Business?"
        title="Reliable tech for your whole team"
        lede="Techmandu for Business focuses on providing reliable tech products with a smooth online shopping experience. It offers quality gadgets, fast delivery, trusted customer support, and a user-friendly platform that makes buying electronics easier and more convenient for customers."
      >
        <FeatureGrid
          items={[
            { icon: BadgePercent, title: '5% off', text: 'Save 5% on thousands of business essentials.' },
            { icon: Briefcase, title: 'Business services', text: 'Business services that support your team.' },
            { icon: Truck, title: 'Fast delivery', text: 'Fast delivery on the same day.' },
          ]}
        />
        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg" variant="primary">
            <Link to="/sign-up">
              Sign up
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/sign-in">Log in to shop</Link>
          </Button>
        </div>
      </Section>

      {/* Business essentials */}
      <section className="bg-ink-25 py-16 sm:py-24">
        <div className="container">
          <div className="relative isolate grid items-center gap-10 overflow-hidden rounded-sheet bg-white p-6 shadow-e2 ring-1 ring-ink-100 sm:p-10 lg:grid-cols-2 lg:p-14">
            <div>
              <p className="text-micro uppercase text-flame-600">Business essentials</p>
              <h2 className="mt-1.5 font-display text-display-lg text-ink-950">Stock the office for less</h2>
              <p className="mt-4 max-w-lg text-body-lg text-ink-600">
                Save now on thousands of business essentials from gadgets, furnitures, stationary and more.
              </p>
              <Button asChild size="lg" variant="flame" className="mt-8">
                <Link to="/collections/business-essentials" prefetch="intent">
                  Shop now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <ul className="grid grid-cols-3 gap-3 sm:gap-4">
              {[
                [Laptop, 'Gadgets', 'bg-brand-50 text-brand-700'],
                [Sofa, 'Furniture', 'bg-flame-50 text-flame-600'],
                [NotebookPen, 'Stationery', 'bg-success-50 text-success-700'],
              ].map(([Icon, label, tint]) => {
                const I = Icon as typeof Laptop;
                return (
                  <li
                    key={label as string}
                    className={`group/ess flex aspect-[3/4] flex-col items-center justify-center gap-3 rounded-card ${tint as string} transition-transform duration-slow ease-out-expo hover:-translate-y-1`}
                  >
                    <I className="h-9 w-9 transition-transform duration-slower ease-spring group-hover/ess:-rotate-6 group-hover/ess:scale-110 sm:h-12 sm:w-12" aria-hidden="true" />
                    <span className="text-small font-semibold text-ink-900 sm:text-body">{label as string}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <Section eyebrow="Getting started" title="Up and running in minutes">
        <StepTimeline
          steps={[
            { title: 'Create a free account', text: 'No fees and no upfront costs to join.' },
            { title: 'Log in to shop', text: 'Browse business essentials, from laptops to stationery.' },
            { title: 'Save automatically', text: 'Your 5% business savings apply as you shop.' },
          ]}
        />
      </Section>

      <FaqSection
        tone="tint"
        items={FAQ}
        lede="Feel free to contact us if your question isn't here."
        aside={
          <Button asChild size="lg" variant="primary">
            <Link to="/contact">
              Contact us
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        }
      />

      <CtaBand
        eyebrow="Want to keep in touch?"
        title="Yes please!"
        lede="Keep me up to date on the latest products, eCatalogues, inspiration and more."
        actions={
          <>
            <Button asChild size="lg" variant="flame">
              <Link to="/sign-up">
                <Mail className="h-4 w-4" />
                Sign up
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className={onNavyOutline}>
              <Link to="/contact">
                <Zap className="h-4 w-4" />
                Talk to us
              </Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
