'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { Link, NavLink } from '@/lib/router';
import { BsFacebook, BsInstagram, BsLinkedin, BsTwitterX, BsWhatsapp } from 'react-icons/bs';
import Img from '@/components/ui/Img';
import { STORE_BADGES } from '@/lib/storeLinks';

const clanLogo = '/assets/images/clan-logo.png';
const fsLogo = '/assets/images/f&Slogo.svg';
const verifiedIcon = '/assets/images/icon-verified_user.svg';

const EASE = [0.22, 1, 0.36, 1];
const reveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: EASE },
};

// Content is unchanged from the previous footer; only the layout and styling are new.
const LOCATIONS = [
  { code: 'DE', address: '2nd Floor, 249, Phase III, Okhla Industrial Estate, South Delhi, Delhi, India, 110020' },
  { code: 'DE', address: 'Ground Floor, 43B, Phase III, Okhla Industrial Area, South Delhi, Delhi 110020' },
  {
    code: 'BE',
    address:
      '8/2, Novel Office Centre, Vibgyor Net Connections, Halasuru Road, Bangalore, Bengaluru Urban,Karnataka 560042',
  },
  {
    code: 'MU',
    address:
      '2nd Floor, Office No 201-202, Santacurz West, Swami Vivekanand Marg, Old Mahehwar Villa, Business Stites 9, Mumbai, Mumbai Suburban, Maharashtra - 400054',
  },
];
const COMPANY = [
  { to: '/about_us', label: 'About', nav: true },
  { to: '/case_studies', label: 'Case Studies', nav: true },
  { to: '/our_business_models/1', label: 'Our Business Models' },
  { to: '/blogs', label: 'Blogs', nav: true },
  { to: '/news', label: 'In News', nav: true },
  { to: '/pricing', label: 'Pricing', nav: true },
];
const POLICIES = [
  { to: '/terms_condition', label: 'Terms & Conditions' },
  { to: '/privacy_policy/', label: 'Privacy Policy' },
  { to: '/pricing_policy', label: 'Pricing Policy' },
  { to: '/refund_cancellation_policy', label: 'Refund & Cancellation Policy' },
];
const HELP = [
  { to: '/contact_us', label: 'Contact Us' },
  { to: '/faqs', label: 'FAQs' },
];
const SOCIAL = [
  { to: 'https://www.facebook.com/clanconnectai', label: 'Facebook', Icon: BsFacebook },
  { to: 'https://www.instagram.com/clan_connect/', label: 'Instagram', Icon: BsInstagram },
  { to: 'https://twitter.com/ClanConnect1', label: 'X (Twitter)', Icon: BsTwitterX },
  { to: 'https://www.linkedin.com/company/clanconnect/mycompany/', label: 'LinkedIn', Icon: BsLinkedin },
  { to: 'https://api.whatsapp.com/send?phone=9289315858', label: 'WhatsApp', Icon: BsWhatsapp },
];

const Footer = () => {
  // The home page ends with its own call-to-action band, so skip the demo card there.
  const isHome = usePathname() === '/';
  const [iframeSrc, setIframeSrc] = React.useState('https://dunsregistered.dnb.com/SealAuthentication.aspx?Cid=1');

  React.useEffect(() => {
    if (window.location.protocol === 'http:') {
      setIframeSrc('http://dunsregistered.dnb.com/SealAuthentication.aspx?Cid=1');
    }
  }, []);

  return (
    <footer className="cc-footer">
      <div className="container">
        {/* Demo prompt card */}
        {!isHome && (
          <motion.section className="cc-footer__ask" {...reveal}>
            <div>
              <h2>Have questions about our platform?</h2>
              <p>We&apos;ll be pleased to walk you through the platform with one of our product consultants.</p>
            </div>
            <Link className="cc-footer__cta request_demo_btn" to="https://www.app.clanconnect.ai/request-a-demo">
              Request a demo <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </Link>
          </motion.section>
        )}

        <motion.div className="cc-footer__grid" {...reveal}>
          <div className="cc-footer__brand">
            <Link to="/" className="cc-footer__logo" aria-label="ClanConnect home">
              <Img alt="ClanConnect" src={clanLogo} raw />
            </Link>

            <div className="cc-footer__award">
              <span className="cc-footer__award-logo">
                <Img src={fsLogo} alt="Frost &amp; Sullivan" />
              </span>
              <div>
                <h3>Competitive Strategy Leadership Award 2023</h3>
                <p>Identified as best in class in the global creator economy industry</p>
              </div>
            </div>

            <div className="cc-footer__trust">
              <span className="cc-footer__verified">
                <Img src={verifiedIcon} alt="" />
                Secure &amp; Verified by Google &amp; Meta
              </span>
              <iframe
                title="D&B registered seal"
                src={iframeSrc}
                width="114"
                height="97"
                frameBorder="0"
                scrolling="no"
                style={{ background: 'transparent' }}
              />
            </div>

            <div className="cc-footer__apps">
              <h3>Get the app</h3>
              <div>
                {STORE_BADGES.map((b) => (
                  <a key={b.key} href={b.href} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.src} alt={b.alt} width="140" height="41" loading="lazy" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="cc-footer__col cc-footer__col--wide">
            <h3>Locations</h3>
            <ul className="cc-footer__locations">
              {LOCATIONS.map((l) => (
                <li key={l.address}>
                  <span>{l.code}</span>
                  <address>{l.address}</address>
                </li>
              ))}
            </ul>
          </div>

          <div className="cc-footer__col">
            <h3>Company</h3>
            <ul className="cc-footer__links">
              {COMPANY.map((l) => (
                <li key={l.to}>{l.nav ? <NavLink to={l.to}>{l.label}</NavLink> : <Link to={l.to}>{l.label}</Link>}</li>
              ))}
            </ul>
          </div>

          <div className="cc-footer__col">
            <h3>Policies</h3>
            <ul className="cc-footer__links">
              {POLICIES.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
            <h3 className="cc-footer__sub">Help</h3>
            <ul className="cc-footer__links">
              {HELP.map((l) => (
                <li key={l.to}>
                  <Link className="ftr_contact_menu" to={l.to}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>

        <div className="cc-footer__bottom">
          <p>
            &copy; {new Date().getFullYear()} ClanConnect. A product of Irida Interactive Private Limited. All Rights
            Reserved.
          </p>
          <div className="cc-footer__social">
            <span>Follow Us</span>
            {SOCIAL.map(({ to, label, Icon }) => (
              <Link key={to} to={to} target="_blank" aria-label={label}>
                <Icon aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Oversized wordmark that rises in as the page ends */}
      <motion.div
        className="cc-footer__wordmark"
        aria-hidden="true"
        initial={{ y: '40%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE }}
      >
        ClanConnect
      </motion.div>
    </footer>
  );
};

export default Footer;
