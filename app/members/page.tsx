import { LiveMembersGrid } from "@/components/live-members-grid";
import type { Metadata } from "next";
import { JpText, jpChunks } from "@/components/jp-text";
import { members } from "@/content/members";
import { pageSocialMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "MEMBERS / 裏キック団",
  description:
    "裏キック団 メンバー。配信中のメンバーは LIVE バッジ付きで表示し、クリックでそのまま配信ページへ移動できます。",
  ...pageSocialMetadata(
    "MEMBERS / 裏キック団",
    "裏キック団 メンバー。配信中のメンバーは LIVE バッジ付きで表示し、クリックでそのまま配信ページへ移動できます。",
    "/members",
  ),
};

export default function MembersPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10 border-b border-border/60 pb-8">
        <p className="text-xs font-bold tracking-[0.3em] text-[var(--accent-kick)]">
          MEMBERS
        </p>
        <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">
          <JpText text="メンバー" maxLen={10} />
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          <JpText text="配信中のメンバーは" />{" "}
          <span className="font-bold text-[var(--accent-pink)]">LIVE</span>{" "}
          <JpText text="バッジが付きます。カードをクリックでそのまま配信ページへ。" />
        </p>
      </header>

      <LiveMembersGrid
        bioChunks={Object.fromEntries(
          members.map((m) => [m.slug, m.bio ? jpChunks(m.bio) : []]),
        )}
        loadingText={<JpText text="取得中..." />}
        errorText={<JpText text="● 配信状態の取得に失敗しました" />}
        liveSuffix={<JpText text="名 配信中" />}
        noneText={<JpText text="○ 現在配信中のメンバーはいません" />}
        totalText={<JpText text="名" />}
        updatedLabel={<JpText text="最終更新" />}
        openLabel={<JpText text="配信ページを開く" />}
      />
    </section>
  );
}
