export const CASE_ORDER = [
	'marketing-para-advogados',
	'marketing-para-clinicas-odontologicas',
	'marketing-para-ecommerce-loja-virtual',
	'marketing-para-eventos-buffet-infantil',
	'marketing-para-escritorio-de-contabilidade',
	'marketing-para-academias',
	'marketing-para-escolas',
	'marketing-digital-para-empresas-nos-estados-unidos',
	'marketing-para-laboratorio-de-exames',
	'marketing-para-empresa-de-engenharia-e-seguranca-do-trabalho',
	'marketing-para-distribuidoras-de-gas',
] as const;

export function sortCasesByMenu<T extends { data: { slug: string } }>(cases: T[]) {
	return [...cases].sort(
		(a, b) => CASE_ORDER.indexOf(a.data.slug as (typeof CASE_ORDER)[number]) - CASE_ORDER.indexOf(b.data.slug as (typeof CASE_ORDER)[number]),
	);
}
