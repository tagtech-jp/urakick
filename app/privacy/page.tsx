import type { Metadata } from "next";
import Link from "next/link";
import { JpText } from "@/components/jp-text";
import { pageSocialMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "プライバシーポリシー / 裏キック団",
  description:
    "裏キック団公式サイトのプライバシーポリシー。Google Analyticsによるアクセス解析とCookieの利用について説明します。",
  ...pageSocialMetadata(
    "プライバシーポリシー / 裏キック団",
    "裏キック団公式サイトのプライバシーポリシー。Google Analyticsによるアクセス解析とCookieの利用について説明します。",
    "/privacy",
  ),
};

const SECTIONS: { title: string; body: string }[] = [
  {
    title: "運営者",
    body: "このサイトは、tagtechが運営しています。本ポリシーは、このサイトにおける情報の取り扱いについて定めるものです。",
  },
  {
    title: "アクセス解析について",
    body: "このサイトでは、利用状況の把握とサイト改善のために、Google LLCが提供するアクセス解析ツール「Google Analytics（GA4）」を利用しています。Google Analyticsは、Cookieを使って、閲覧したページ、参照元、利用したデバイスやブラウザの種類などの情報を収集します。収集される情報に、氏名やメールアドレスなど個人を特定できる情報は含まれません。",
  },
  {
    title: "Googleへの情報送信について",
    body: "Google Analyticsで収集された情報はGoogleへ送信され、Googleのプライバシーポリシーに基づいて処理されます。Googleがパートナーのサイトやアプリを利用する際にデータをどのように使用するかについては、以下のリンク先をご覧ください。",
  },
  {
    title: "欧州地域からのアクセスについて",
    body: "欧州経済領域（EEA）、英国、スイスからのアクセスについては、同意が得られていないため、Cookieを使った計測は行いません。広告目的のCookieは、地域を問わず使用していません。",
  },
  {
    title: "Cloudflare Web Analyticsについて",
    body: "このサイトでは、Cloudflare社のアクセス解析「Cloudflare Web Analytics」も利用しています。こちらはCookieを使用せず、個人を特定しない形でアクセス数などを計測します。",
  },
  {
    title: "計測を無効にする方法",
    body: "Google Analyticsによる計測を無効にしたい場合は、ブラウザのCookie設定でCookieを無効にするか、Googleが提供するオプトアウトアドオンをご利用ください。Cookieを無効にしても、このサイトの閲覧に支障はありません。",
  },
  {
    title: "本ポリシーの変更",
    body: "本ポリシーの内容は、必要に応じて変更することがあります。変更後の内容は、このページに掲載した時点から効力を持ちます。",
  },
];

export default function PrivacyPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-[0.3em] text-[var(--accent-kick)]">
        PRIVACY POLICY
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
        <JpText text="プライバシーポリシー" maxLen={10} />
      </h1>
      <p className="mt-4 text-sm text-muted-foreground">
        <JpText text="制定日：2026年12月18日" />
      </p>

      <div className="mt-10 space-y-8">
        {SECTIONS.map((section) => (
          <div key={section.title}>
            <h2 className="text-lg font-black tracking-tight sm:text-xl">
              <JpText text={section.title} maxLen={10} />
            </h2>
            <p className="mt-2 text-base leading-relaxed text-foreground/85">
              <JpText text={section.body} />
            </p>
            {section.title === "Googleへの情報送信について" && (
              <p className="mt-2 text-base leading-relaxed">
                <a
                  href="https://www.google.com/policies/privacy/partners/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[var(--accent-kick)] underline underline-offset-4 hover:opacity-80"
                >
                  <JpText text="Googleによるデータの使用について" />
                </a>
              </p>
            )}
            {section.title === "計測を無効にする方法" && (
              <p className="mt-2 text-base leading-relaxed">
                <a
                  href="https://tools.google.com/dlpage/gaoptout/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[var(--accent-kick)] underline underline-offset-4 hover:opacity-80"
                >
                  <JpText text="Google Analyticsオプトアウトアドオン" />
                </a>
              </p>
            )}
          </div>
        ))}

        <div>
          <h2 className="text-lg font-black tracking-tight sm:text-xl">
            <JpText text="お問い合わせ" maxLen={10} />
          </h2>
          <p className="mt-2 text-base leading-relaxed text-foreground/85">
            <JpText text="本ポリシーに関するお問い合わせは、" />
            <Link
              href="/contact"
              className="font-bold text-[var(--accent-kick)] underline underline-offset-4 hover:opacity-80"
            >
              <JpText text="お問い合わせページ" />
            </Link>
            <JpText text="からお願いします。" />
          </p>
        </div>
      </div>
    </section>
  );
}
