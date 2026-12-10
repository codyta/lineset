// @ts-check
import { fileURLToPath } from "node:url";
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import svelte from "@astrojs/svelte";
import vue from "@astrojs/vue";
import { defineConfig } from "astro/config";
import starlightTypeDoc, { typeDocSidebarGroup } from "starlight-typedoc";
import rehypeLineset from "../src/rehype.ts";

// The docs use lineset from the local source, so every example shows the code in this branch.
/** @param {string} file */
const src = (file) => fileURLToPath(new URL(`../src/${file}`, import.meta.url));

export default defineConfig({
  // The docs' own prose uses lineset: [brackets] in markdown become groups.
  markdown: { rehypePlugins: [rehypeLineset] },
  integrations: [
    starlight({
      title: "lineset",
      description: "Keep phrases together on one line, in any framework.",
      social: [{ icon: "github", label: "GitHub", href: "https://github.com/codyta/lineset" }],
      editLink: { baseUrl: "https://github.com/codyta/lineset/edit/main/docs/" },
      customCss: ["./src/styles/custom.css"],
      plugins: [
        starlightTypeDoc({
          entryPoints: ["../src/index.ts", "../src/react.tsx", "../src/vue.ts", "../src/solid.ts", "../src/rehype.ts"],
          tsconfig: "../tsconfig.json",
          output: "reference/api",
          sidebar: { label: "API reference", collapsed: true },
          typeDoc: { excludeInternal: true, excludePrivate: true, readme: "none" },
        }),
      ],
      sidebar: [
        { label: "Start here", items: ["getting-started", "why", "parsing-rules", "styling"] },
        {
          label: "Frameworks",
          items: ["frameworks/react", "frameworks/vue", "frameworks/solid", "frameworks/svelte", "frameworks/astro"],
        },
        { label: "Without a framework", items: ["guides/html", "guides/rich-text", "guides/markdown", "guides/parser"] },
        typeDocSidebarGroup,
      ],
    }),
    react(),
    vue(),
    svelte(),
  ],
  vite: {
    resolve: {
      alias: [
        { find: /^lineset$/, replacement: src("index.ts") },
        { find: /^lineset\/react$/, replacement: src("react.tsx") },
        { find: /^lineset\/vue$/, replacement: src("vue.ts") },
        { find: /^lineset\/solid$/, replacement: src("solid.ts") },
        { find: /^lineset\/svelte$/, replacement: src("svelte/index.js") },
        { find: /^lineset\/astro$/, replacement: src("astro/LineSet.astro") },
        { find: /^lineset\/rehype$/, replacement: src("rehype.ts") },
        // The Astro component's private import of linesetMarkup.
        { find: /^#markup$/, replacement: src("markup.ts") },
      ],
    },
  },
});
