import type { Metadata } from "next";
import Link from "next/link";
import { JpText } from "@/components/jp-text";
import { pageSocialMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "利用規約 / 裏キック団",
  description:
    "裏キック団公式サイトの利用規約。コンテンツの権利留保、スクレイピング・AI学習等の禁止、準拠法と管轄裁判所について定めます。",
  ...pageSocialMetadata(
    "利用規約 / 裏キック団",
    "裏キック団公式サイトの利用規約。コンテンツの権利留保、スクレイピング・AI学習等の禁止、準拠法と管轄裁判所について定めます。",
    "/terms",
  ),
};

const PROHIBITED: string[] = [
  "本サイトへの自動化されたアクセス、クローリング、スクレイピング、スパイダリング、その他プログラム等を用いた本コンテンツの収集、抽出、複製、蓄積",
  "本コンテンツの全部または一部を、テキスト・データマイニング、情報解析、統計解析、検索インデックスの作成（運営者が明示的に許可した検索エンジンによる通常のインデックス作成を除く）に利用すること",
  "本コンテンツを、人工知能、機械学習モデル、生成AI、大規模言語モデル等の学習、事前学習、追加学習（ファインチューニング）、強化学習、評価、検証に利用すること",
  "本コンテンツを用いて、RAG（検索拡張生成）用データベース、ベクトルデータベース、埋め込み（embedding）、要約・翻訳・言い換えのためのコーパスを作成し、または第三者に作成させること",
  "前各号の目的で、本コンテンツを第三者に提供、販売、貸与、送信、共有すること",
  "robots.txt、ai.txt、tdmrep.json、HTTPヘッダー、メタタグその他の機械可読な意思表示、アクセス制限、レート制限、認証、CAPTCHAその他の技術的保護手段を回避し、または無効化して本サイトにアクセスすること",
  "本サイトのサーバー、ネットワークまたは運営に過度な負荷を与える頻度・方法でアクセスすること",
  "本コンテンツを複製、翻案、公衆送信、再配布し、または本コンテンツと実質的に同一・類似のデータベース、サービス、生成物を提供すること",
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-black tracking-tight sm:text-xl">
        <JpText text={title} maxLen={18} />
      </h2>
      <div className="mt-2 space-y-3 text-base leading-relaxed text-foreground/85">
        {children}
      </div>
    </div>
  );
}

function P({ text }: { text: string }) {
  return (
    <p>
      <JpText text={text} />
    </p>
  );
}

export default function TermsPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-xs font-bold tracking-[0.3em] text-[var(--accent-kick)]">
        TERMS OF USE
      </p>
      <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
        <JpText text="利用規約" maxLen={10} />
      </h1>
      <p className="mt-4 text-sm text-muted-foreground">
        <JpText text="制定日：2026年12月18日" />
      </p>
      <p className="mt-4 text-base leading-relaxed text-foreground/85">
        <JpText text="本規約は、tagtech（以下「運営者」といいます）が運営する裏キック団公式サイト（以下「本サイト」といいます）の利用条件を定めるものです。本サイトを利用する方（以下「利用者」といいます）は、本規約に同意したものとみなします。" />
      </p>

      <div className="mt-10 space-y-8">
        <Section title="第1条（権利留保・スクレイピングおよびAI学習等の禁止）">
          <P text="1. 権利の帰属と留保：本サイトに掲載される文章、画像、イラスト、写真、音声、動画、音楽、データ、データベース、プログラム、デザイン、ロゴ、キャラクターその他一切のコンテンツ（以下「本コンテンツ」といいます）に関する著作権、著作隣接権、商標権その他の知的財産権および一切の権利は、運営者 tagtech または正当な権利者に帰属します。運営者は、本コンテンツについて、テキスト・データマイニング、情報解析、機械学習および人工知能の開発・学習に係る一切の権利を明示的に留保します（rights reserved / TDM reservation）。" />
          <P text="2. 禁止行為：利用者は、運営者の事前の書面による許諾なく、次の行為をしてはなりません。" />
          <ol className="list-decimal space-y-2 pl-6">
            {PROHIBITED.map((item) => (
              <li key={item}>
                <JpText text={item} />
              </li>
            ))}
          </ol>
          <P text="3. 機械可読な留保の尊重：利用者は、本サイトが robots.txt、/.well-known/tdmrep.json、tdm-reservation ヘッダー、メタタグその他により表示する権利留保およびアクセス条件を尊重しなければなりません。当該表示は、本条の禁止を補完するものであり、表示の有無にかかわらず本条の禁止は適用されます。" />
          <P text="4. 例外：前各項は、法令により明示的に認められる私的利用、引用その他適法な利用までを禁止するものではありません。ただし、利用者が本規約に同意して本サイトを利用する場合、利用者は契約上、本条の禁止を遵守するものとします。検索エンジンによる通常のクローリングおよびインデックス作成については、運営者が robots.txt 等で許可した範囲に限ります。" />
          <P text="5. 違反時の措置：運営者は、本条に違反するアクセスまたは利用を検知した場合、事前の通知なく、アクセスの遮断、IPアドレス・ユーザーエージェント等の制限、アカウントの停止、コンテンツ提供の停止その他必要な措置を講じることができます。利用者は、違反により運営者または第三者に損害を与えた場合、その損害を賠償する責任を負います。" />
          <P text="6. 削除・学習済みモデルへの対応の請求：運営者は、本条に違反して収集・学習に利用された本コンテンツについて、収集者・学習者に対し、収集データ、複製物、データベースからの削除、使用停止、および法令・契約上認められる範囲での是正を求めることができます。" />
          <P text="7. 許諾の申請：本コンテンツのスクレイピング、データマイニング、AI学習等への利用を希望する場合は、事前に運営者の書面による許諾（有償ライセンスを含む）を取得してください。許諾なく行われた利用は、許諾申請の有無にかかわらず禁止されます。" />
        </Section>

        <Section title="第2条（準拠法・管轄裁判所）">
          <P text="1. 本規約および本サイトの利用に関する一切の事項は、日本法に準拠し、日本法に従って解釈されるものとします。" />
          <P text="2. 本規約または本サイトの利用に関して生じた紛争については、運営者の所在地を管轄する裁判所を第一審の専属的合意管轄裁判所とします。ただし、法令により他の裁判所が専属管轄を有する場合、または消費者契約法その他の強行法規により本項の効力が制限される場合は、その法令の定めに従います。" />
          <P text="3. 前項は、運営者が、侵害行為地、被告の住所地その他法令上管轄が認められる裁判所において、差止め、損害賠償その他の請求を行うことを妨げるものではありません。" />
        </Section>

        <Section title="English summary">
          <p>
            <strong>Reservation of rights / No scraping or AI training.</strong>{" "}
            All content on this site is owned by tagtech or its licensors. All
            rights are reserved, including text and data mining (TDM) rights.
            Without prior written permission, you must not scrape, crawl, mine,
            copy, or collect content by automated means, or use content for
            AI/machine-learning training, fine-tuning, evaluation, embeddings,
            or RAG databases, or provide content to third parties for such
            purposes. You must respect robots.txt, /.well-known/tdmrep.json,
            tdm-reservation headers, meta tags, access controls, and rate
            limits, and must not circumvent technical measures. This does not
            prohibit uses expressly permitted by applicable law, such as
            lawful quotation or private use; if you use this site under these
            Terms, you agree to comply with this section as a contractual
            obligation. Search-engine crawling/indexing is permitted only as
            allowed by robots.txt.
          </p>
          <p>
            <strong>Governing law / Jurisdiction.</strong> These Terms are
            governed by the laws of Japan. Disputes arising from these Terms or
            use of this site shall be subject to the exclusive jurisdiction of
            the court having jurisdiction over the location of the operator as
            the court of first instance, except where mandatory law provides
            otherwise. This does not prevent tagtech from bringing claims in
            any other court of competent jurisdiction.
          </p>
          <P text="日本語版と英語版で解釈が異なる場合は、日本語版を優先します。" />
        </Section>

        <Section title="お問い合わせ">
          <p>
            <JpText text="本規約に関するお問い合わせは、" />
            <Link
              href="/contact"
              className="font-bold text-[var(--accent-kick)] underline underline-offset-4 hover:opacity-80"
            >
              <JpText text="お問い合わせページ" />
            </Link>
            <JpText text="からお願いします。" />
          </p>
        </Section>
      </div>
    </section>
  );
}
