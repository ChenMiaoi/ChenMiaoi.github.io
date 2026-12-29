export type HeroineId =
	| "murasame"
	| "yoshino"
	| "mako"
	| "nene"
	| "meguru"
	| "nanami"
	| "ayase"
	| "kanna"
	| "natsume"
	| "noa"
	| "amane"
	| "kurumi";

export interface YuzusoftHeroine {
	id: HeroineId;
	name: string;
	jpName: string;
	work: string;
	role: string;
	accent: string;
	accentSoft: string;
	sprite: string;
	chibi: string;
	quote: string;
}

export const HEROINE_CAST: Record<HeroineId, YuzusoftHeroine> = {
	murasame: {
		id: "murasame",
		name: "丛雨",
		jpName: "Murasame",
		work: "千恋＊万花",
		role: "星夜守护 · 系统物语",
		accent: "#e25d7a",
		accentSoft: "rgba(226, 93, 122, 0.16)",
		sprite: "/images/yuzusoft/heroine-murasame.webp",
		chibi: "/images/yuzusoft/chibi-murasame.webp",
		quote: "哼哼，不管前面藏着什么深奥的奥秘，就由吾辈来为你指引吧！",
	},
	yoshino: {
		id: "yoshino",
		name: "芳乃",
		jpName: "Yoshino",
		work: "千恋＊万花",
		role: "巫女记录 · Linux 事件",
		accent: "#de688b",
		accentSoft: "rgba(222, 104, 139, 0.16)",
		sprite: "/images/yuzusoft/heroine-yoshino.webp",
		chibi: "/images/yuzusoft/chibi-yoshino.webp",
		quote: "每一份笔记都像神社里的典籍，静静珍藏着走过的每一段旅途。",
	},
	mako: {
		id: "mako",
		name: "茉子",
		jpName: "Mako",
		work: "千恋＊万花",
		role: "暗影向导 · 分支探索",
		accent: "#e28858",
		accentSoft: "rgba(226, 136, 88, 0.16)",
		sprite: "/images/yuzusoft/heroine-mako.webp",
		chibi: "/images/yuzusoft/chibi-mako.webp",
		quote: "嘿嘿，再复杂的线索只要跟着我走一遍，很快就能理清头绪啦！",
	},
	nene: {
		id: "nene",
		name: "宁宁",
		jpName: "Nene",
		work: "魔女的夜宴",
		role: "星夜魔女 · 序章启程",
		accent: "#d65a82",
		accentSoft: "rgba(214, 90, 130, 0.16)",
		sprite: "/images/yuzusoft/heroine-nene.webp",
		chibi: "/images/yuzusoft/chibi-nene.webp",
		quote: "从翻开第一页到点亮整条路线的那一刻，就像施展魔法一样令人心动呢……",
	},
	meguru: {
		id: "meguru",
		name: "爱瑠",
		jpName: "Meguru",
		work: "魔女的夜宴",
		role: "元气搭档 · 底层冒险",
		accent: "#f085a8",
		accentSoft: "rgba(240, 133, 168, 0.16)",
		sprite: "/images/yuzusoft/heroine-meguru.webp",
		chibi: "/images/yuzusoft/chibi-meguru.webp",
		quote: "好耶！今天也精神满满地一起去探索代码世界吧！",
	},
	nanami: {
		id: "nanami",
		name: "七海",
		jpName: "Nanami",
		work: "RIDDLE JOKER",
		role: "贴心妹妹 · 日常整理",
		accent: "#e46e88",
		accentSoft: "rgba(228, 110, 136, 0.16)",
		sprite: "/images/yuzusoft/heroine-nanami.webp",
		chibi: "/images/yuzusoft/chibi-nanami.webp",
		quote: "放心交给我吧，所有的存档和进度我都帮你整理得明明白白！",
	},
	ayase: {
		id: "ayase",
		name: "绫濑",
		jpName: "Ayase",
		work: "RIDDLE JOKER",
		role: "学院王牌 · LLVM 事件",
		accent: "#8f7ef0",
		accentSoft: "rgba(143, 126, 240, 0.16)",
		sprite: "/images/yuzusoft/heroine-ayase.webp",
		chibi: "/images/yuzusoft/chibi-ayase.webp",
		quote: "无论是编译优化还是写代码，追求的都是丝毫不差的优雅与效率。",
	},
	kanna: {
		id: "kanna",
		name: "栞那",
		jpName: "Kanna",
		work: "星光咖啡馆与死神之蝶",
		role: "星光侍者 · 角色档案",
		accent: "#6aa8f2",
		accentSoft: "rgba(106, 168, 242, 0.16)",
		sprite: "/images/yuzusoft/heroine-kanna.webp",
		chibi: "/images/yuzusoft/chibi-kanna.webp",
		quote: "欢迎光临星光咖啡馆。需要我为你泡一杯热茶，再翻开下一章吗？",
	},
	natsume: {
		id: "natsume",
		name: "夏目",
		jpName: "Natsume",
		work: "星光咖啡馆与死神之蝶",
		role: "咖啡馆看板 · Cargo 事件",
		accent: "#e29d48",
		accentSoft: "rgba(226, 157, 72, 0.16)",
		sprite: "/images/yuzusoft/heroine-natsume.webp",
		chibi: "/images/yuzusoft/chibi-natsume.webp",
		quote: "店里的热茶和手头的工具链，都已经替你准备妥当了。",
	},
	noa: {
		id: "noa",
		name: "乃爱",
		jpName: "Noa",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "天界来客 · 灵感构造",
		accent: "#5ba9f5",
		accentSoft: "rgba(91, 169, 245, 0.16)",
		sprite: "/images/yuzusoft/heroine-noa.webp",
		chibi: "/images/yuzusoft/chibi-noa.webp",
		quote: "把天马行空的灵感写成优雅的代码，感觉就像天使降临般轻松呢！",
	},
	amane: {
		id: "amane",
		name: "天音",
		jpName: "Amane",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "傲娇督学 · 细节把关",
		accent: "#eb829e",
		accentSoft: "rgba(235, 130, 158, 0.16)",
		sprite: "/images/yuzusoft/heroine-amane.webp",
		chibi: "/images/yuzusoft/chibi-amane.webp",
		quote: "喂，可别偷懒跳过关键细节哦，要好好把这一章看到最后！",
	},
	kurumi: {
		id: "kurumi",
		name: "来海",
		jpName: "Kurumi",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "元气学妹 · 事件手账",
		accent: "#f17ea8",
		accentSoft: "rgba(241, 126, 168, 0.16)",
		sprite: "/images/yuzusoft/heroine-kurumi.webp",
		chibi: "/images/yuzusoft/chibi-kurumi.webp",
		quote: "辛苦啦！这次特别事件的进度和关键细节，我都帮你贴好便签咯～",
	},
};

export const HEROINE_LIST: YuzusoftHeroine[] = Object.values(HEROINE_CAST);

export const SLOT_THUMBS = {
	memory: "/images/yuzusoft/thumb-memory.webp",
	vfs: "/images/yuzusoft/thumb-vfs.webp",
	erofs: "/images/yuzusoft/thumb-erofs.webp",
	hardware: "/images/yuzusoft/thumb-hardware.webp",
	chisel: "/images/yuzusoft/thumb-chisel.webp",
	verilog: "/images/yuzusoft/thumb-verilog.webp",
} as const;

const HEROINE_MATCH_RULES: ReadonlyArray<{
	heroine: HeroineId;
	keywords: readonly string[];
}> = [
	{ heroine: "murasame", keywords: ["memory", "内存"] },
	{ heroine: "mako", keywords: ["vfs"] },
	{ heroine: "yoshino", keywords: ["erofs", "fs", "文件"] },
	{ heroine: "nene", keywords: ["boot", "启动"] },
	{ heroine: "nanami", keywords: ["bsv", "bluespec"] },
	{ heroine: "noa", keywords: ["chisel"] },
	{ heroine: "amane", keywords: ["verilog", "systemverilog"] },
	{ heroine: "ayase", keywords: ["hdl", "硬件设计语言", "hardware-language"] },
	{ heroine: "meguru", keywords: ["cpu"] },
	{ heroine: "kurumi", keywords: ["riscv", "risc-v"] },
];

const THUMB_MATCH_RULES: ReadonlyArray<{
	thumb: keyof typeof SLOT_THUMBS;
	keywords: readonly string[];
}> = [
	{ thumb: "memory", keywords: ["memory", "内存"] },
	{ thumb: "vfs", keywords: ["vfs"] },
	{ thumb: "erofs", keywords: ["erofs", "文件"] },
	{ thumb: "chisel", keywords: ["chisel"] },
	{ thumb: "verilog", keywords: ["verilog"] },
	{ thumb: "hardware", keywords: ["bsv", "riscv", "risc-v", "cpu"] },
];

const THUMB_POOL = Object.values(SLOT_THUMBS);

function resolveHeroine(text: string, index: number): YuzusoftHeroine {
	const key = text.toLowerCase();
	for (const rule of HEROINE_MATCH_RULES) {
		if (rule.keywords.some((kw) => key.includes(kw))) {
			return HEROINE_CAST[rule.heroine];
		}
	}
	return HEROINE_LIST[Math.abs(index) % HEROINE_LIST.length];
}

export function heroineForSeries(
	slugOrTitle: string | undefined,
	index = 0,
): YuzusoftHeroine {
	return resolveHeroine(slugOrTitle ?? "", index);
}

export function heroineForArticle(
	slugOrTitle: string | undefined,
	seriesKey: string | undefined,
	index = 0,
): YuzusoftHeroine {
	return resolveHeroine(`${slugOrTitle ?? ""} ${seriesKey ?? ""}`, index);
}

export function thumbForArticle(
	slugOrTitle: string | undefined,
	seriesKey: string | undefined,
	index = 0,
): string {
	const key = `${slugOrTitle ?? ""} ${seriesKey ?? ""}`.toLowerCase();
	for (const rule of THUMB_MATCH_RULES) {
		if (rule.keywords.some((kw) => key.includes(kw))) {
			return SLOT_THUMBS[rule.thumb];
		}
	}
	return THUMB_POOL[Math.abs(index) % THUMB_POOL.length];
}

export function heroineForProject(
	projectId: string | undefined,
): YuzusoftHeroine {
	const key = (projectId ?? "").toLowerCase();
	if (key.includes("llvm")) return HEROINE_CAST.ayase;
	if (key.includes("cargo")) return HEROINE_CAST.natsume;
	if (key.includes("linux")) return HEROINE_CAST.yoshino;
	return HEROINE_CAST.kurumi;
}
