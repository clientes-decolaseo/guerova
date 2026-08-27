import { getCollection, type CollectionEntry } from 'astro:content';

export async function getPublishedPosts() {
	const posts = await getCollection('blog', ({ data }) => !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function formatPostDate(date: Date) {
	return new Intl.DateTimeFormat('pt-BR', {
		day: 'numeric',
		month: 'long',
		year: 'numeric',
	}).format(date);
}

export function getRelatedPosts(
	posts: CollectionEntry<'blog'>[],
	current: CollectionEntry<'blog'>,
	limit = 3,
) {
	return posts
		.filter((post) => post.id !== current.id && post.data.category === current.data.category)
		.slice(0, limit);
}
