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

interface FooterProps {
  collections: RootLoaderData['collections'];
  staticPages: RootLoaderData['staticPages'];
  socialLinks: RootLoaderData['socialLinks'];
}

const NewFooter = ({ collections, staticPages, socialLinks }: FooterProps) => {
  const socialLinksObject = React.useMemo(() => {
    if (!socialLinks) return [];

    const links = [];

    if (socialLinks.facebook) {
      links.push({
        name: 'Facebook',
        href: socialLinks.facebook,
        icon: FacebookIcon,
      });
    }
    if (socialLinks.twitter) {
      links.push({
        name: 'Twitter',
        href: socialLinks.twitter,
        icon: TwitterIcon,
      });
    }
    if (socialLinks.instagram) {
      links.push({
        name: 'Instagram',
        href: socialLinks.instagram,
        icon: InstagramIcon,
      });
    }
    if (socialLinks.linkedin) {
      links.push({
        name: 'LinkedIn',
        href: socialLinks.linkedin,
        icon: LinkedinIcon,
      });
    }
    if (socialLinks.youtube) {
      links.push({
        name: 'YouTube',
        href: socialLinks.youtube,
        icon: YoutubeIcon,
      });
    }
    if (socialLinks.whatsapp) {
      links.push({
        name: 'WhatsApp',
        href: socialLinks.whatsapp,
        icon: MessageCircleIcon,
      });
    }
    if (socialLinks.tiktok) {
      links.push({
        name: 'TikTok',
        href: socialLinks.tiktok,
        icon: TwitterIcon,
      }); // Using Twitter icon as placeholder for TikTok
    }

    return links;
  }, [socialLinks]);

  const companyLinks = staticPages.items.map((item) => ({
    name: item.title,
    href: item.slug,
  }));

  const contactInfo = [
    { type: 'email', value: 'info@techmandu.com', icon: MailIcon },
    { type: 'phone', value: '+977 9841234567', icon: PhoneIcon },
    { type: 'location', value: 'Kathmandu, Nepal', icon: MapPinIcon },
  ];

  const aboutText =
    'It is your all-in-one destination for the latest gadgets, home appliances, and cutting-edge electronics. From smartphones to smart home devices, we bring you quality, variety, and unbeatable prices.';

  return (
    <footer className="bg-white border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* About Section */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              About Techmandu
            </h3>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">
              {aboutText}
            </p>

            {/* Social Media Icons */}
            <div className="flex space-x-4">
              {socialLinksObject.map((social) => {
                const IconComponent = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={social.name}
                  >
                    <IconComponent size={20} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Company Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Company
            </h3>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={`static/${link.href}`}
                    className="text-gray-600 hover:text-gray-900 text-sm transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Useful Links Section */}
          {/* <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Collections
                        </h3>
                        <ul className="space-y-3">
                            {collections.map((collection) => (
                                <li key={collection.id}>
                                    <Link
                                        to={`/collections/${collection.slug}`}
                                        className="text-gray-600 hover:text-gray-900 text-sm transition-colors"
                                    >
                                        {collection.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div> */}

          {/* Useful Links Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Collections
            </h3>
            <ul className="space-y-3">
              {collections.slice(0, 3).map((collection) => (
                <li key={collection.id}>
                  <Link
                    to={`/collections/${collection.slug}`}
                    className="text-gray-600 hover:text-gray-900 text-sm transition-colors"
                  >
                    {collection.name}
                  </Link>
                </li>
              ))}
            </ul>

            {/* View More Button */}
            {collections.length > 3 && (
              <div className="mt-3">
                <Link
                  to="/categories"
                  className="text-pink-600 hover:text-pink-800 text-sm font-medium transition-colors"
                >
                  View More &rarr;
                </Link>
              </div>
            )}
          </div>

          {/* Contact Us Section */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Contact Us
            </h3>

            {/* Contact Info */}
            <div className="space-y-3">
              {contactInfo.map((contact) => {
                const IconComponent = contact.icon;
                return (
                  <div
                    key={contact.type}
                    className="flex items-center text-gray-600 text-sm"
                  >
                    <IconComponent size={16} className="mr-2 flex-shrink-0" />
                    <span>{contact.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-gray-200 mt-12 pt-8">
          <div className="text-center text-sm text-gray-600">
            © 2025 Techmandu — All Rights Reserved | Powered by{' '}
            <span className="text-orange-500 font-medium">Techmandu</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default NewFooter;
