import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const faqItem = z.object({
	question: z.string(),
	answer: z.string(),
});

const processStep = z.object({
	title: z.string(),
	description: z.string(),
});

const services = defineCollection({
	loader: glob({ pattern: '**/*.json', base: './src/content/services' }),
	schema: z.object({
		title: z.string(),
		slug: z.string(),
		heroEyebrow: z.string().optional().default(''),
		heroSubtitle: z.string(),
		heroIntro: z.string(),
		whyTitle: z.string(),
		whyIntro: z.string(),
		whyListLeft: z.array(z.string()),
		whyListRight: z.array(z.string()),
		benefitsTitle: z.string().default('Benefícios'),
		benefits: z.array(z.string()),
		processEyebrow: z.string(),
		processTitle: z.string(),
		processIntro: z.string().optional(),
		processSteps: z.array(processStep),
		galleryTitle: z.string().optional(),
		galleryImages: z.array(z.string()).optional(),
		faqEyebrow: z.string(),
		faqTitle: z.string(),
		faqIntro: z.string(),
		faqs: z.array(faqItem),
		seoTitle: z.string(),
		seoDescription: z.string(),
	}),
});

const caseStrategy = z.object({
	title: z.string(),
	description: z.string(),
	bullets: z.array(z.string()).optional(),
});

const caseResult = z.object({
	stat: z.string(),
	description: z.string(),
});

const cases = defineCollection({
	loader: glob({ pattern: '**/*.json', base: './src/content/cases' }),
	schema: z.object({
		title: z.string(),
		slug: z.string(),
		clientName: z.string(),
		segment: z.string(),
		headline: z.string(),
		intro: z.string(),
		challengesIntro: z.string().optional(),
		challenges: z.array(z.string()),
		strategies: z.array(caseStrategy),
		results: z.array(caseResult),
		nextStepsText: z.string(),
		seoTitle: z.string(),
		seoDescription: z.string(),
	}),
});

// Posts: usar `import { render } from 'astro:content'` — nunca `entry.render()`.
const blog = defineCollection({
	loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			slug: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			category: z.string(),
			heroImage: image().optional(),
			draft: z.boolean().default(false),
		}),
});

export const collections = { services, cases, blog };
