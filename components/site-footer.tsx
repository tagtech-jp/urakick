import Link from "next/link";
import { JpText } from "@/components/jp-text";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-base font-bold tracking-wide">
              <span className="text-kick-soft">The Back Kick Gang</span>
              <span className="ml-2 text-sm text-muted-foreground"><JpText text="裏キック団" /></span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              <JpText text="ふわっち発・Kickを盛り上げる配信者集団" />
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-[var(--accent-kick)]">
              <JpText text="ホーム" />
            </Link>
            <Link href="/members" className="hover:text-[var(--accent-kick)]">
              <JpText text="メンバー" />
            </Link>
            <Link href="/about" className="hover:text-[var(--accent-kick)]">
              <JpText text="アバウト" />
            </Link>
            <Link href="/rules" className="hover:text-[var(--accent-kick)]">
              <JpText text="ルール" />
            </Link>
            <Link href="/contact" className="hover:text-[var(--accent-kick)]">
              <JpText text="お問い合わせ" />
            </Link>
            <Link href="/privacy" className="hover:text-[var(--accent-kick)]">
              <JpText text="プライバシーポリシー" />
            </Link>
            <Link href="/terms" className="hover:text-[var(--accent-kick)]">
              <JpText text="利用規約" />
            </Link>
          </nav>
        </div>
        <p className="text-xs text-muted-foreground/70">
          © {new Date().getFullYear()} The Back Kick Gang / <JpText text="裏キック団" />
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground/70">
          © tagtech. All rights reserved.{" "}
          <JpText text="本サイトのコンテンツ（文章・画像・音声・動画・データ・プログラム等）の無断転載・複製・スクレイピング・クローリング・テキスト/データマイニング・AI/機械学習（生成AIの学習・追加学習・RAG用データベース作成を含む）への利用を禁止します。詳細は" />
          <Link href="/terms" className="underline underline-offset-2 hover:text-[var(--accent-kick)]">
            <JpText text="利用規約" />
          </Link>
          <JpText text="をご覧ください。" />
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground/70">
          No scraping, crawling, text/data mining, or use for AI/machine-learning
          training (including generative AI training, fine-tuning, and RAG
          databases) without prior written permission. See{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-[var(--accent-kick)]">
            Terms of Use
          </Link>
          .
        </p>
      </div>
    </footer>
  );
}
