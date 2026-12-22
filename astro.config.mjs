// @ts-check
import { execSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// lastmod real, sem inventar data:
// - posts do blog: pubDate do frontmatter (não há campo de atualização);
// - demais páginas: data do último commit do arquivo-fonte (git log).
// Sem git no ambiente de build, cai para o mtime do arquivo-fonte
// (data real do checkout/edição, nunca futura) para nenhuma URL ficar sem lastmod.
const rootDir = process.cwd();

/** @type {Map<string, string>} rota -> data ISO */
const routeLastmod = new Map();

function gitDate(file) {
	try {
		const out = execSync(`git log -1 --format=%cI -- "${file}"`, {
			cwd: rootDir,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		}).trim();
		if (out) return out;
	} catch {
		// sem git: usa o mtime do arquivo-fonte abaixo
	}
	try {
		return statSync(path.join(rootDir, file)).mtime.toISOString();
	} catch {
		return undefined;
	}
}

function setRouteDate(route, date) {
	if (date) routeLastmod.set(route, new Date(date).toISOString());
}

// Páginas estáticas: rota -> arquivo-fonte
const staticRoutes = {
	'/': 'src/pages/index.astro',
	'/sobre/': 'src/pages/sobre.astro',
	'/servicos/': 'src/pages/servicos/index.astro',
	'/cases/': 'src/pages/cases/index.astro',
	'/materiais/': 'src/pages/materiais/index.astro',
	'/materiais/diagnostico-em-marketing-digital/':
		'src/pages/materiais/diagnostico-em-marketing-digital.astro',
	'/cursos/': 'src/pages/cursos.astro',
	'/cursos/curso-meta-ads/': 'src/pages/cursos/curso-meta-ads.astro',
	'/lancamentos/': 'src/pages/lancamentos.astro',
	'/servicos/video-maker/': 'src/pages/servicos/video-maker.astro',
	'/materiais/diagnostico-do-instagram/': 'src/pages/materiais/diagnostico-do-instagram.astro',
	'/agencia-de-marketing-digital-em-mogi-das-cruzes/':
		'src/pages/agencia-de-marketing-digital-em-mogi-das-cruzes.astro',
	'/contato/': 'src/pages/contato.astro',
};
for (const [route, file] of Object.entries(staticRoutes)) {
	setRouteDate(route, gitDate(file));
}

// Serviços e cases: slug do JSON -> data do arquivo
for (const [dir, prefix] of [
	['src/content/services', '/servicos/'],
	['src/content/cases', '/cases/'],
]) {
	for (const name of readdirSync(path.join(rootDir, dir)).filter((n) => n.endsWith('.json'))) {
		const data = JSON.parse(readFileSync(path.join(rootDir, dir, name), 'utf8'));
		if (data?.slug) setRouteDate(`${prefix}${data.slug}/`, gitDate(`${dir}/${name}`));
	}
}

// Blog: pubDate do frontmatter; listagem usa o post publicado mais recente
let latestPostDate;
for (const name of readdirSync(path.join(rootDir, 'src/content/blog')).filter((n) =>
	/\.(md|mdx)$/.test(n),
)) {
	const raw = readFileSync(path.join(rootDir, 'src/content/blog', name), 'utf8');
	const frontmatter = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
	const slug = frontmatter.match(/^slug:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim();
	const pubDate = frontmatter.match(/^pubDate:\s*"?([^"\n]+)"?\s*$/m)?.[1]?.trim();
	const draft = /^draft:\s*true\s*$/m.test(frontmatter);
	if (!slug || !pubDate || draft) continue;
	setRouteDate(`/blog/${slug}/`, pubDate);
	if (!latestPostDate || new Date(pubDate) > new Date(latestPostDate)) latestPostDate = pubDate;
}
setRouteDate('/blog/', latestPostDate);

// Fora do sitemap (decisão confirmada por Senna em 2026-12-21):
// trabalhe, política de privacidade e paginação do blog. A 404 nunca entra.
const sitemapExcluded = new Set(['/trabalhe-na-guerova/', '/politica-de-privacidade/', '/404/']);

// https://astro.build/config
export default defineConfig({
	site: 'https://guerova.com.br',
	output: 'static',
	trailingSlash: 'always',
	compressHTML: true,
	build: {
		inlineStylesheets: 'always',
	},
	integrations: [
		sitemap({
			filter: (page) => {
				const pathname = new URL(page).pathname;
				return !sitemapExcluded.has(pathname) && !/^\/blog\/\d+\/$/.test(pathname);
			},
			serialize: (item) => {
				const lastmod = routeLastmod.get(new URL(item.url).pathname);
				if (lastmod) item.lastmod = lastmod;
				return item;
			},
		}),
		mdx(),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
