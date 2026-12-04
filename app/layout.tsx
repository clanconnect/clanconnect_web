import type { Metadata } from "next";
import Script from "next/script";

import "bootstrap-icons/font/bootstrap-icons.min.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "slick-carousel/slick/slick.css";
import "@/assets/stylesheets/clan_connect/scss/style.scss";
import "@/assets/stylesheets/clan_connect/css/style.css";
import "@/assets/stylesheets/clan_connect/css/fontStyle.css";
import "@/assets/stylesheets/clan_connect/css/style-static.css";
import "@/assets/stylesheets/clan_connect/css/style_responsive.css";
import "@/assets/App.css";
import "@/assets/index.css";
import "react-toastify/dist/ReactToastify.css";

import { Header } from "@/layout/header";
import Footer from "@/layout/footer";
import ScrollToTop from "@/components/scrollToTop";
import AppEffects from "@/components/AppEffects";
import SiteLoader from "@/components/SiteLoader";
import FloatingCta from "@/components/FloatingCta";
import { outfit } from "./fonts";

const BASE_URL = "https://www.clanconnect.ai";

export const metadata: Metadata = {
  // Relative asset URLs (og:image etc.) resolve against the domain actually
  // serving this deployment, so previews work before the custom domain moves over.
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : BASE_URL
  ),
  title: "Influencer Marketing Platform for company & agency | ClanConnect",
  description:
    "Clan Connect - Connecting Brands. Empowering Creators. Collaborate with 100K+ social media influencers.",
  icons: {
    icon: [{ url: "/favicon.ico", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    siteName: "ClanConnect",
    type: "website",
    locale: "en_IN",
    url: BASE_URL,
    images: [{ url: "/og/home.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/og/home.jpg"],
  },
  other: {
    "facebook-domain-verification": "9qwykcq70dsjwhl574eepg7r2xl8wv",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded&display=block"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/icon?family=Material+Symbols+Rounded"
        />
      </head>
      <body className={outfit.variable} suppressHydrationWarning>
        <SiteLoader />
        {/* Google Tag Manager */}
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-P4S3TMD');`}
        </Script>
        {/* End Google Tag Manager */}
        <Header />
        {children}
        <Footer />
        <FloatingCta />
        <ScrollToTop />
        <AppEffects />
      </body>
    </html>
  );
}
