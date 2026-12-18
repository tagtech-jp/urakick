import type { Metadata } from "next";
import Script from "next/script";
import { Noto_Sans_JP, JetBrains_Mono, RocknRoll_One } from "next/font/google";
import "./globals.css";
import { pageSocialMetadata } from "@/lib/site-metadata";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

const jetBrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const rocknrollOne = RocknRoll_One({
  variable: "--font-rocknroll-one",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "The Back Kick Gang / 裏キック団 公式サイト",
  description:
    "ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団。",
  metadataBase: new URL("https://urakick.tagtech.jp"),
  other: { "tdm-reservation": "1" },
  // Self-canonical per route, resolved against metadataBase (urakick.tagtech.jp).
  alternates: { canonical: "./" },
  ...pageSocialMetadata(
    "The Back Kick Gang / 裏キック団",
    "ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団。",
    "./",
  ),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${notoSansJp.variable} ${jetBrainsMono.variable} ${rocknrollOne.variable} h-full antialiased`}
    >
            <body className="min-h-full flex flex-col">
        {/* Google Analytics 4 (G-731WEX3KV4) with Consent Mode v2.
            Order matters: consent defaults must be queued before config. */}
        <Script id="ga-consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent', 'default', {
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'analytics_storage': 'denied',
              'region': ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH']
            });
            gtag('consent', 'default', {
              'ad_storage': 'denied',
              'ad_user_data': 'denied',
              'ad_personalization': 'denied',
              'analytics_storage': 'granted'
            });
          `}
        </Script>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-731WEX3KV4"
          strategy="afterInteractive"
        />
        <Script id="ga-config" strategy="afterInteractive">
          {`
            gtag('js', new Date());
            gtag('config', 'G-731WEX3KV4');
          `}
        </Script>
        <SiteHeader />
        <main className="flex-1 flex flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
