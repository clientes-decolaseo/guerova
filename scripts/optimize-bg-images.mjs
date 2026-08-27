import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const write = process.argv.includes('--write');

/**
 * Backgrounds used via CSS (url()), so they skip astro:assets.
 * Add new entries here instead of copying raw files into CSS.
 */
const jobs = [
	{
		src: 'src/assets/backgrounds/guerova-bg-source.png',
		dest: 'public/images/guerova-bg-optimized.webp',
		maxWidth: 1920,
		quality: 78,
	},
];

function kib(bytes) {
	return `${(bytes / 1024).toFixed(1)} KiB`;
}

async function optimize({ src, dest, maxWidth, quality }) {
	const absSrc = path.join(rootDir, src);
	const absDest = path.join(rootDir, dest);
	const sourceStat = await stat(absSrc);
	const image = sharp(absSrc);
	const meta = await image.metadata();
	const width = Math.min(meta.width ?? maxWidth, maxWidth);

	const pipeline = sharp(absSrc)
		.resize({ width, withoutEnlargement: true })
		.webp({ quality, effort: 6 });

	const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });

	console.log(
		`${write ? 'WRITE' : 'DRY-RUN'} ${src} (${kib(sourceStat.size)}, ${meta.width}×${meta.height}) → ${dest} (~${kib(info.size)}, ${info.width}×${info.height}, q${quality})`,
	);

	if (!write) return;

	await mkdir(path.dirname(absDest), { recursive: true });
	await writeFile(absDest, data);
}

async function main() {
	if (!write) {
		console.log('Modo dry-run. Passe --write para gerar os arquivos.\n');
	}

	for (const job of jobs) {
		await optimize(job);
	}
}

main().catch((error) => {
	console.error('Falha ao otimizar imagens de fundo:', error);
	process.exit(1);
});
