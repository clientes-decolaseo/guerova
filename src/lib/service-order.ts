export const SERVICE_ORDER = [
	'gestao-de-trafego',
	'gestao-de-redes-sociais',
	'desenvolvimento-de-website-e-pagina-de-vendas',
	'seo-search-engine-optimization',
	'sistemas-com-inteligencia-artificial-para-marketing-digital',
	'automacao-de-marketing-digital',
	'lancamento-de-cursos-on-line',
] as const;

export function sortServicesByMenu<T extends { data: { slug: string } }>(services: T[]) {
	return [...services].sort(
		(a, b) => SERVICE_ORDER.indexOf(a.data.slug as (typeof SERVICE_ORDER)[number]) - SERVICE_ORDER.indexOf(b.data.slug as (typeof SERVICE_ORDER)[number]),
	);
}
