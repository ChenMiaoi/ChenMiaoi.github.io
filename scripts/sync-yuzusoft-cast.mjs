import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { basename, extname, join, resolve } from "node:path";
import sharp from "sharp";

const root = resolve();
const customRoot = join(root, "public/images/yuzusoft-cast");
const outDir = join(root, "public/images/yuzusoft");

mkdirSync(join(customRoot, "sprites"), { recursive: true });
mkdirSync(join(customRoot, "chibis"), { recursive: true });
mkdirSync(outDir, { recursive: true });

async function syncFolder(srcDir, prefix) {
	if (!existsSync(srcDir)) return 0;
	let count = 0;
	for (const file of readdirSync(srcDir)) {
		if (!/\.(png|webp|jpg|jpeg)$/i.test(file)) continue;
		const id = basename(file, extname(file)).toLowerCase();
		const target = join(outDir, `${prefix}-${id}.webp`);
		await sharp(join(srcDir, file))
			.trim({ threshold: 4 })
			.webp({ quality: 94, alphaQuality: 100, effort: 5 })
			.toFile(target);
		console.log(`Synced ${prefix}-${id}.webp`);
		count += 1;
	}
	return count;
}

const sprites = await syncFolder(join(customRoot, "sprites"), "heroine");
const chibis = await syncFolder(join(customRoot, "chibis"), "chibi");
console.log(`Done: synced ${sprites} sprites and ${chibis} chibis.`);
