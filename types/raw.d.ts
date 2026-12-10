// Raw text imports for .mdx content (raw-loader via next.config.ts
// turbopack rules), used for build-time content baking in the static export.
declare module "*.mdx" {
  const content: string;
  export default content;
}
