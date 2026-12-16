import { Fragment } from "react";
import { loadDefaultJapaneseParser } from "budoux";

// 文節keepスパン＋<wbr>（2026-12-16 改行恒久対策）
// BudouX境界のうち Intl.Segmenter('ja') 単語境界と一致し、助詞・小書き等が
// 行頭に来ない境界だけを改行可能点にする（ずれる境界は隣接チャンクをマージ）。
// 長すぎるチャンクは許可境界で分割し、横溢れを防ぐ。
const parser = loadDefaultJapaneseParser();
const PARTICLE_START = new Set([..."はがをにへとでもやの"]);
const SMALL_START = new Set([..."、。ーゃゅょぁぃぅぇぉっ！？」』）】…"]);
const OPEN_END = new Set([..."「『（【"]);

function allowedBreaks(text: string): Set<number> {
  const seg = new Intl.Segmenter("ja", { granularity: "word" });
  const bounds = new Set<number>([0, text.length]);
  const segAt = new Map<number, string>();
  for (const s of seg.segment(text)) {
    bounds.add(s.index);
    segAt.set(s.index, s.segment);
  }
  const ok = new Set<number>();
  for (let i = 1; i < text.length; i++) {
    const a = text[i - 1];
    const b = text[i];
    if (/\s/.test(a) || /\s/.test(b)) { ok.add(i); continue; }
    if (OPEN_END.has(a)) continue;
    if (SMALL_START.has(b) && !"、。・".includes(a)) continue;
    if (PARTICLE_START.has(b) && segAt.get(i) === b && !"、。・".includes(a)) continue;
    if (!bounds.has(i) && !/[\s、。・／/｜|]/.test(a) && !/[\s、。・／/｜|]/.test(b)) continue;
    ok.add(i);
  }
  return ok;
}

export function jpChunks(text: string, maxLen = 14): string[] {
  if (!/[ぁ-んァ-ヶ一-龠]/.test(text)) return [text];
  const ok = allowedBreaks(text);
  const bounds = [0];
  let pos = 0;
  for (const c of parser.parse(text)) {
    pos += c.length;
    if (pos < text.length && ok.has(pos)) bounds.push(pos);
  }
  bounds.push(text.length);
  const final = [0];
  for (let k = 1; k < bounds.length; k++) {
    let start = final[final.length - 1];
    while (bounds[k] - start > maxLen) {
      let cand = -1;
      for (let i = start + 4; i <= start + maxLen && i < bounds[k]; i++) {
        if (ok.has(i)) cand = i;
      }
      if (cand < 0) break;
      final.push(cand);
      start = cand;
    }
    final.push(bounds[k]);
  }
  const out: string[] = [];
  for (let k = 1; k < final.length; k++) out.push(text.slice(final[k - 1], final[k]));
  return out.filter((c) => c.length > 0);
}

export function JpText({ text, maxLen = 14 }: { text: string; maxLen?: number }) {
  const chunks = jpChunks(text, maxLen);
  return (
    <>
      {chunks.map((c, i) => (
        <Fragment key={i}>
          {i > 0 ? <wbr /> : null}
          <span className="kb">{c}</span>
        </Fragment>
      ))}
    </>
  );
}
