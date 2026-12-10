import matter from "gray-matter";
// Build-time import of the rules MDX (raw text via raw-loader, see
// next.config.ts) so /rules is fully static: content is baked in at
// build time with no runtime filesystem access.
import rawRules from "@/content/rules/oki-10.mdx";

export type Rule = {
  id: number;
  text: string;
  penalty: boolean;
  note: string | null;
};

export type RuleFrontmatter = {
  title: string;
  description: string;
  制定日: string;
  改定日: string | null;
  改定回数: number;
  適用範囲: string;
  罰則方針: string;
  rules: Rule[];
};

export type RuleData = {
  frontmatter: RuleFrontmatter;
  body: string;
};

export function getRules(): RuleData {
  const { data, content } = matter(rawRules);
  return {
    frontmatter: data as RuleFrontmatter,
    body: content.trim(),
  };
}
