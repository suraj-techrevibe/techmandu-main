import React from 'react';
import { Link } from '@remix-run/react';
import {
  TwitterIcon,
  FacebookIcon,
  InstagramIcon,
  GithubIcon,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  YoutubeIcon,
  LinkedinIcon,
  MessageCircleIcon,
} from 'lucide-react';
import { RootLoaderData } from '~/root';
import KhaltiIcon from '~/assets/svgs/payment-methods/khalti.svg';
import StripeIcon from '~/assets/svgs/payment-methods/stripe.svg';

interface FooterProps {
  collections: RootLoaderData['collections'];
  staticPages: RootLoaderData['staticPages'];
  socialLinks: RootLoaderData['socialLinks'];
}

const NewFooter = ({ collections, staticPages, socialLinks }: FooterProps) => {
  const socialLinksObject = React.useMemo(() => {
    if (!socialLinks) return []

    const links = []

    if (socialLinks.facebook) {
      links.push({
        name: "Facebook",
        href: socialLinks.facebook,
        icon: FacebookIcon,
      })
    }
    if (socialLinks.twitter) {
      links.push({
        name: "Twitter",
        href: socialLinks.twitter,
        icon: TwitterIcon,
      })
    }
    if (socialLinks.instagram) {
      links.push({
        name: "Instagram",
        href: socialLinks.instagram,
        icon: InstagramIcon,
      })
    }
    if (socialLinks.linkedin) {
      links.push({
        name: "LinkedIn",
        href: socialLinks.linkedin,
        icon: LinkedinIcon,
      })
    }
    if (socialLinks.youtube) {
      links.push({
        name: "YouTube",
        href: socialLinks.youtube,
        icon: YoutubeIcon,
      })
    }
    if (socialLinks.whatsapp) {
      links.push({
        name: "WhatsApp",
        href: socialLinks.whatsapp,
        icon: MessageCircleIcon,
      })
    }
    if (socialLinks.tiktok) {
      links.push({
        name: "TikTok",
        href: socialLinks.tiktok,
        icon: TwitterIcon,
      })
    }

    return links
  }, [socialLinks])

  const companyLinks = staticPages.items.map((item) => ({
    name: item.title,
    href: item.slug,
  }))

  const usefulLinks = [
    { title: "Customer Support", href: "/support" },
    { title: "Delivary Details", href: "/delivary-details" },
    { title: "News", href: "/news" },
    { title: "Terms & Conditions", href: "/terms" },
    { title: "Privacy Policy", href: "/privacy-policy" },
  ]

  const contackUsLinks = [
    { title: "FAQs", href: "/faqs" },
    { title: "Track Orders", href: "/#track-order" },
    { title: "Shipping", href: "/shipping" },
    { title: "Cancellation", href: "/cancellation" },
    { title: "Returns", href: "/returns" },
  ]

  const contactDetails = [
    { type: "email", value: "techmandu.Support@gmail.com", icon: MailIcon },
    { type: "phone", value: "+977 9812345678", icon: PhoneIcon },
    { type: "location", value: "123 Main Street, Anytown,USA", icon: MapPinIcon },
  ]

  const aboutText =
    "It is your all-in-one destination for the latest gadgets, home appliances, and cutting-edge electronics. From smartphones to smart home devices, we bring you quality, variety, and unbeatable prices."

  return (
    <footer className="bg-primary text-white">
      <div className="container mx-auto px-4 py-8 md:py-12 lg:py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-6">
          {/* About Section - Full width on mobile, spans 2 columns on tablet, 1 column on desktop */}
          <div className="md:col-span-3 lg:col-span-1">
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">About Techmandu</h3>
            <p className="text-white/80 text-sm leading-relaxed mb-4 md:mb-6">{aboutText}</p>

            {/* Social Media Icons - Show on mobile and tablet */}
            <div className="flex gap-3 lg:hidden">
              {socialLinksObject.map((social) => {
                const IconComponent = social.icon
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="text-white hover:text-white/80 transition-colors"
                    aria-label={social.name}
                  >
                    <IconComponent size={20} />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Company Section */}
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">Company</h3>
            <ul className="space-y-2">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={`static/${link.href}`}
                    className="text-white/80 hover:text-white text-sm transition-colors block"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links Section */}
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">Useful Links</h3>
            <ul className="space-y-2">
              {usefulLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={`static/${link.href}`}
                    className="text-white/80 hover:text-white text-sm transition-colors block"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us Section */}
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">Contact Us</h3>
            <ul className="space-y-2">
              {contackUsLinks.map((link, i) => (
                <li key={i}>
                  <a
                    href={`static/${link.href}`}
                    className="text-white/80 hover:text-white text-sm transition-colors block"
                  >
                    {link.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Details Section */}
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">Details</h3>
            <div className="space-y-2">
              {contactDetails.map((contact) => {
                const IconComponent = contact.icon
                return (
                  <div key={contact.type} className="flex items-start text-white/80 text-sm">
                    <IconComponent size={16} className="mr-2 mt-0.5 flex-shrink-0" />
                    <span className="break-words">{contact.value}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Payment Methods Section */}
          <div>
            <h3 className="text-base md:text-lg font-semibold mb-3 md:mb-4">Payment Methods</h3>
            <div className="flex flex-wrap items-center gap-3">
              <div className="bg-white px-3 py-1.5 rounded">
                <img src={KhaltiIcon} className="font-bold text-sm" />
              </div>
              <div className="bg-white px-3 py-1.5 rounded">
                <img src={StripeIcon} className="font-bold text-sm" />
              </div>
            </div>
          </div>
        </div>

        {/* Social Media Icons - Show only on desktop */}
        <div className="hidden lg:flex gap-3 mt-8 pt-8">
          {socialLinksObject.map((social) => {
            const IconComponent = social.icon
            return (
              <a
                key={social.name}
                href={social.href}
                className="text-white hover:text-white/80 transition-colors"
                aria-label={social.name}
              >
                <IconComponent size={20} />
              </a>
            )
          })}
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-white mt-6 md:mt-8 lg:mt-6 pt-6 md:pt-8">
          <div className="text-center text-sm text-white/80">© 2025 Techmandu — All Rights Reserved</div>
        </div>
      </div>
    </footer>
  )
}

export default NewFooter;
