# アバター画像管理ガイド

メンバーのアバター画像を管理するディレクトリです。
全11名分を自サイト保存（外部サービス依存なし）しています。

---

## ファイル命名規則

```
{kickユーザー名}.webp
```

例: `eseakanyan0928.webp`

`content/members/members.json` の `avatar` フィールドは
`/avatars/{kickユーザー名}.webp` を指します。

---

## 推奨サイズ・形式

| 項目 | 推奨値 |
|-----|-------|
| サイズ | 512×512 px以下（正方形、元画像より拡大しない） |
| 形式 | WebP（品質82目安） |
| 縦横比 | 1:1（正方形必須） |

---

## 追加・更新手順

1. 公開プロフィール画像（Kick / X）を用意する
2. 正方形に切り出し、512px以下へ縮小してWebP化する
3. `{kickユーザー名}.webp` としてこのディレクトリに保存する
4. `content/members/members.json` の `avatar` を `/avatars/{kickユーザー名}.webp` に設定する

---

## 現在の登録ファイルと出典（2026-12-17取得）

| ファイル | メンバー | 出典 |
|--------|----------|------|
| zenitu_desu.webp | 全一（団長） | 既存ローカルPNG（512×512）からWebP化 |
| eseakanyan0928.webp | エセアカにゃん | 既存ローカルPNG（512×512）からWebP化 |
| erupi1022.webp | えるぴ | 既存ローカルPNG（512×512）からWebP化 |
| akirametai_hime.webp | おっちち姫 | X公開プロフィール画像（https://unavatar.io/x/akirametai_hime 経由で取得） |
| kokiaizawa.webp | 相沢香輝 | X公開プロフィール画像（https://unavatar.io/x/Kana_A369 経由で取得） |
| kiteretsu661.webp | 奇天烈むろひ | X公開プロフィール画像（https://unavatar.io/x/kiteretsumurohi 経由で取得） |
| endynomikamado.webp | エンディー | X公開プロフィール画像（https://unavatar.io/x/endy_yokosuka 経由で取得） |
| maruco10.webp | まるこ | X公開プロフィール画像（https://unavatar.io/x/xjapanlastgig 経由で取得） |
| naka7980naka.webp | なかちゃん | X公開プロフィール画像（https://unavatar.io/x/7980ken 経由で取得） |
| migichichi.webp | 右乳 | X公開プロフィール画像（https://unavatar.io/x/migi_fuwa 経由で取得） |
| pompikasatoshi.webp | ぽんぴかさとし | X公開プロフィール画像（https://unavatar.io/x/PompikaSatoshi 経由で取得） |

Xのアイコンが変わった場合は再取得して差し替えてください。
