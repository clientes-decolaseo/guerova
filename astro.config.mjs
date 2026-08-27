// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://guerova.com.br',
	output: 'static',
	trailingSlash: 'always',
	compressHTML: true,
	build: {
		inlineStylesheets: 'always',
	},
	integrations: [sitemap(), mdx()],
	vite: {
		plugins: [tailwindcss()],
	},
});
