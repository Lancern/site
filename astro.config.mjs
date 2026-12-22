import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import vercel from "@astrojs/vercel";
import mermaid from "astro-mermaid";
import rehypeMathjax from "rehype-mathjax";
import remarkMath from "remark-math";

function rehypeWrapTables() {
  return (tree) => {
    const visit = (node) => {
      if (!node || !Array.isArray(node.children)) {
        return;
      }
      for (let i = 0; i < node.children.length; i += 1) {
        const child = node.children[i];
        if (child && child.type === "element" && child.tagName === "table") {
          node.children[i] = {
            type: "element",
            tagName: "div",
            properties: { className: ["table-wrapper"] },
            children: [child],
          };
        } else {
          visit(child);
        }
      }
    };
    visit(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  site: "https://lancern.xyz",
  compressHTML: true,
  integrations: [
    mdx(),
    mermaid({
      autoTheme: false,
    }),
  ],
  markdown: {
    processor: unified(),
    shikiConfig: {
      themes: {
        light: "github-light",
        dark: "github-dark",
      },
    },
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeMathjax, rehypeWrapTables],
  },
  output: "static",
  adapter: vercel({
    isr: {
      // Vercel will cache each on-demand rendering page for 10 minutes.
      expiration: 10,
    },
  }),
});
