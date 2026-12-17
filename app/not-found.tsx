import type { Metadata } from "next";

// 404ページにcanonicalを付けない（layoutの自己canonical継承で /_not-found を指すのを防ぐ）
export const metadata: Metadata = {
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <main style={{ padding: "4rem 1.5rem", textAlign: "center" }}>
      <h1>ページが見つかりません</h1>
      <p>お探しのページは、移動したか、存在しません。</p>
      <p><a href="/">トップページへ戻る</a></p>
    </main>
  );
}
