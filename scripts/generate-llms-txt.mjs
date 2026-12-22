import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const site = 'https://guerova.com.br';

function oneLine(text = '') {
	return String(text).replace(/\s+/g, ' ').trim();
}

function parseFrontmatter(raw) {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	if (!match) return {};

	/** @type {Record<string, string>} */
	const data = {};
	for (const line of match[1].split(/\r?\n/)) {
		const idx = line.indexOf(':');
		if (idx === -1) continue;
		const key = line.slice(0, idx).trim();
		let value = line.slice(idx + 1).trim();
		if (
			(value.startsWith('"') && value.endsWith('"')) ||
			(value.startsWith("'") && value.endsWith("'"))
		) {
			value = value.slice(1, -1);
		}
		data[key] = value;
	}
	return data;
}

async function loadJsonCollection(dir) {
	const abs = path.join(rootDir, dir);
	// Ordenação estável: readdir não garante ordem entre máquinas/filesystems.
	const files = (await readdir(abs)).filter((name) => name.endsWith('.json')).sort();
	const items = [];

	for (const file of files) {
		const data = JSON.parse(await readFile(path.join(abs, file), 'utf8'));
		if (!data?.slug || !data?.title) continue;
		items.push(data);
	}

	return items.sort((a, b) => (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0));
}

async function loadPosts() {
	const abs = path.join(rootDir, 'src/content/blog');
	let files = [];
	try {
		files = (await readdir(abs))
			.filter((name) => name.endsWith('.md') || name.endsWith('.mdx'))
			.sort();
	} catch {
		return [];
	}

	const posts = [];
	for (const file of files) {
		const raw = await readFile(path.join(abs, file), 'utf8');
		const data = parseFrontmatter(raw);
		if (!data.slug || !data.title) continue;
		if (data.draft === 'true') continue;
		posts.push({
			title: data.title,
			slug: data.slug,
			description: data.description || '',
			pubDate: data.pubDate ? new Date(data.pubDate) : new Date(0),
		});
	}

	// Data desc; desempate por slug para a saída ser idêntica em qualquer máquina.
	return posts.sort(
		(a, b) => b.pubDate - a.pubDate || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0),
	);
}

async function main() {
	const [posts, services, cases] = await Promise.all([
		loadPosts(),
		loadJsonCollection('src/content/services'),
		loadJsonCollection('src/content/cases'),
	]);

	const lines = [
		'# Guerova Marketing Digital',
		'',
		'> Agência de marketing digital em Suzano: tráfego, SEO, websites, IA e performance para empresas crescerem com consistência.',
		'',
		'## Empresa',
		'',
		'- Nome: Guerova (Guerova Marketing Digital)',
		'- Razão social: GUEROVA SOLUÇÕES DIGITAIS LTDA',
		'- CNPJ: 33.324.490/0001-30',
		'- Endereço: Rua Abdo Rachid, 160, Sala 04 – Centro, Suzano/SP – CEP 08674-050',
		'- WhatsApp: (11) 97349-6053',
		'- E-mail: contato@guerova.com.br',
		'- Horário: segunda a sexta, das 09h às 18h (almoço das 12h às 13h)',
		'- Cidades atendidas: Suzano, Mogi das Cruzes, Poá, Ferraz de Vasconcelos, Arujá e Itaquaquecetuba, com atendimento remoto em todo o Brasil',
		'- Fundador: Eron Soares',
		'- Avaliações no Google: 5,0 (74 avaliações)',
		'- Perfil da Empresa no Google: https://share.google/lEmiCWlX3zZw3rPhL',
		'- Instagram: https://www.instagram.com/guerovamarketing/',
		'- LinkedIn: https://www.linkedin.com/company/guerovamarketing',
		'- Facebook: https://www.facebook.com/guerova.marketingdigital',
		'- YouTube: https://www.youtube.com/channel/UCc8qBj8xS5LC5l8Yyecx1kw',
		'- TikTok: https://www.tiktok.com/@guerova.marketing',
		'- Pinterest: https://br.pinterest.com/guerovamarketing/',
		'',
		'## Páginas',
		'',
		`- [Home](${site}/): Estratégia, dados e IA para impulsionar resultados reais.`,
		`- [Sobre](${site}/sobre/): A agência Guerova Marketing Digital em Suzano é uma agência com foco em vendas para seus clientes, conheça e surpreenda-se!`,
		`- [Serviços](${site}/servicos/): Gestão de tráfego, redes sociais, websites, SEO, inteligência artificial, vendarketing e lançamento de cursos.`,
		`- [Cases](${site}/cases/): Resultados reais em academias, clínicas, escritórios, e-commerces e outros segmentos.`,
		`- [Materiais](${site}/materiais/): Diagnóstico em Marketing Digital e conteúdos para fortalecer sua operação.`,
		`- [Cursos](${site}/cursos/): Cursos da Guerova Academy, um tema por mês; em janeiro, o Curso Meta Ads.`,
		`- [Curso Meta Ads](${site}/cursos/curso-meta-ads/): Curso de janeiro da Guerova Academy sobre anúncios no Instagram e no Facebook.`,
		`- [Lançamentos](${site}/lancamentos/): Lançamentos mensais de cursos da Guerova Academy.`,
		`- [Diagnóstico do Instagram](${site}/materiais/diagnostico-do-instagram/): Ferramenta gratuita de análise do perfil do Instagram da empresa.`,
		`- [Agência de Marketing Digital em Mogi das Cruzes](${site}/agencia-de-marketing-digital-em-mogi-das-cruzes/): Atendimento a empresas de Mogi das Cruzes e do Alto Tietê a partir da base em Suzano: tráfego pago, redes sociais, sites, SEO, automação com IA e vídeos.`,
		`- [Contato](${site}/contato/): Converse com especialistas em marketing digital e solicite um orçamento.`,
		`- [Blog](${site}/blog/): Os melhores conteúdos sobre Marketing Digital para a sua empresa vender mais e se manter informada.`,
		'',
		'## Serviços',
		'',
	];

	for (const service of services) {
		lines.push(
			`- [${service.title}](${site}/servicos/${service.slug}/): ${oneLine(service.seoDescription || service.heroSubtitle || '')}`,
		);
	}

	lines.push('', '## Cases', '');

	for (const entry of cases) {
		lines.push(
			`- [${entry.title}](${site}/cases/${entry.slug}/): ${oneLine(entry.seoDescription || entry.intro || '')}`,
		);
	}

	lines.push('', '## Blog', '');

	if (posts.length === 0) {
		lines.push('Nenhum post publicado no momento.');
	} else {
		for (const post of posts) {
			lines.push(`- [${post.title}](${site}/blog/${post.slug}/): ${oneLine(post.description)}`);
		}
	}

	lines.push('');

	const outPath = path.join(rootDir, 'public/llms.txt');
	await mkdir(path.dirname(outPath), { recursive: true });
	await writeFile(outPath, lines.join('\n'), 'utf8');
	console.log(
		`llms.txt gerado: ${posts.length} post(s), ${services.length} serviço(s), ${cases.length} case(s) → public/llms.txt`,
	);
}

main().catch((error) => {
	console.error('Falha ao gerar llms.txt:', error);
	process.exit(1);
});
