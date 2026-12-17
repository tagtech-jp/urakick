import type { Metadata } from "next";
import Link from "next/link";
import { JpText } from "@/components/jp-text";
import { members } from "@/content/members";
import { pageSocialMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "ABOUT / 裏キック団",
  description:
    "裏キック団（The Back Kick Gang）について。ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団です。",
  ...pageSocialMetadata(
    "ABOUT / 裏キック団",
    "裏キック団（The Back Kick Gang）について。ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団です。",
    "/about",
  ),
};

const SECTIONS = [
  {
    title: "設立の経緯",
    body: "裏キック団は、ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団です。ふわっちで活動するメンバーが Kick でも配信を行うことで、Kick シーンを盛り上げています。",
  },
  {
    title: "活動内容",
    body: "メンバーはそれぞれの配信スタイルで Kick シーンに参加しています。雑談・ゲーム・音楽など、各メンバーの個性を活かした配信を毎日どこかで実施しています。",
  },
  {
    title: "レイドパス文化",
    body: "配信終了時のレイドパスを通じて、メンバー同士で視聴者を相互に送り合う応援文化を大切にしています。誕生日メンバーへのバースデーレイドパスは恒例です。",
  },
  {
    title: "ルールと運営",
    body: "全一団長を中心に、メンバー同士で揉めない・配信内での暴力行為禁止など、明確なルールを設けて健全な活動を継続しています。詳しくは裏キック団ルールをご覧ください。",
  },
];

export default function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-[0.3em] text-[var(--accent-kick)]">
        ABOUT
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
        The Back Kick Gang
      </h1>
      <p className="mt-1 text-xl font-bold tracking-tight text-foreground/85">
        <JpText text="裏キック団" maxLen={10} />
      </p>

      <p className="mt-8 text-base leading-relaxed text-foreground/85">
        <JpText text="裏キック団は、ふわっちを主に活動しているメンバーが Kick を盛り上げるために、全一団長が設立した配信者集団です。" />
        <JpText text={`現在は全${members.length}名で活動しています。`} />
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
          </div>
        ))}

        <div>
          <h2 className="text-lg font-black tracking-tight sm:text-xl">
            <JpText text="このサイトについて" maxLen={10} />
          </h2>
          <p className="mt-2 text-base leading-relaxed text-foreground/85">
            <JpText text="このサイトでは、メンバーの配信状況がリアルタイムで反映されます。配信中のメンバーには" />
            <span className="ml-1 mr-1 font-bold text-[var(--accent-pink)]">LIVE</span>
            <JpText text="バッジが表示され、クリックすると配信ページへ直接移動できます。" />
          </p>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap gap-3 border-t border-border/60 pt-8">
        <Link
          href="/members"
          className="rounded-md border border-[var(--accent-kick)]/60 bg-[var(--accent-kick)]/10 px-5 py-2.5 text-sm font-bold tracking-wider text-[var(--accent-kick)] transition-all hover:bg-[var(--accent-kick)]/20"
        >
          <JpText text="メンバー" /> →
        </Link>
        <Link
          href="/rules"
          className="rounded-md border border-border bg-card/80 px-5 py-2.5 text-sm font-bold tracking-wider text-foreground/90 transition-all hover:border-foreground hover:text-foreground"
        >
          <JpText text="裏キック団ルール" /> →
        </Link>
        <Link
          href="/contact"
          className="rounded-md border border-border bg-card/80 px-5 py-2.5 text-sm font-bold tracking-wider text-foreground/90 transition-all hover:border-foreground hover:text-foreground"
        >
          <JpText text="お問い合わせ" /> →
        </Link>
      </div>
    </section>
  );
}
