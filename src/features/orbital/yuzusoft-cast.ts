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
		role: "Linux 内存管理 · 核心守护",
		accent: "#e25d7a",
		accentSoft: "rgba(226, 93, 122, 0.16)",
		sprite: "/images/yuzusoft/heroine-murasame.webp",
		chibi: "/images/yuzusoft/chibi-murasame.webp",
		quote: "哼哼，页表和物理内存的奥秘，就由吾辈来为你指引吧！",
	},
	yoshino: {
		id: "yoshino",
		name: "芳乃",
		jpName: "Yoshino",
		work: "千恋＊万花",
		role: "Linux 文件系统 · Linux Guild",
		accent: "#de688b",
		accentSoft: "rgba(222, 104, 139, 0.16)",
		sprite: "/images/yuzusoft/heroine-yoshino.webp",
		chibi: "/images/yuzusoft/chibi-yoshino.webp",
		quote: "文件系统就像神社里的典籍，井然有序地存放着每一份记忆。",
	},
	mako: {
		id: "mako",
		name: "茉子",
		jpName: "Mako",
		work: "千恋＊万花",
		role: "Linux VFS · 虚拟文件层",
		accent: "#e28858",
		accentSoft: "rgba(226, 136, 88, 0.16)",
		sprite: "/images/yuzusoft/heroine-mako.webp",
		chibi: "/images/yuzusoft/chibi-mako.webp",
		quote: "嘿嘿，VFS 的六大核心对象，跟着我走一遍就全清楚啦！",
	},
	nene: {
		id: "nene",
		name: "宁宁",
		jpName: "Nene",
		work: "魔女的夜宴",
		role: "Linux 启动链路 · Boot",
		accent: "#d65a82",
		accentSoft: "rgba(214, 90, 130, 0.16)",
		sprite: "/images/yuzusoft/heroine-nene.webp",
		chibi: "/images/yuzusoft/chibi-nene.webp",
		quote: "从上电复位到进入内核的那一刻，就像点亮魔法阵一样令人心动呢……",
	},
	meguru: {
		id: "meguru",
		name: "爱瑠",
		jpName: "Meguru",
		work: "魔女的夜宴",
		role: "RISC-V CPU · 体系结构",
		accent: "#f085a8",
		accentSoft: "rgba(240, 133, 168, 0.16)",
		sprite: "/images/yuzusoft/heroine-meguru.webp",
		chibi: "/images/yuzusoft/chibi-meguru.webp",
		quote: "好耶！一起来手写一颗会跑 Linux 的 RISC-V 处理器吧！",
	},
	nanami: {
		id: "nanami",
		name: "七海",
		jpName: "Nanami",
		work: "RIDDLE JOKER",
		role: "BSV 语法 · 硬件规则调度",
		accent: "#e46e88",
		accentSoft: "rgba(228, 110, 136, 0.16)",
		sprite: "/images/yuzusoft/heroine-nanami.webp",
		chibi: "/images/yuzusoft/chibi-nanami.webp",
		quote: "放心交给我吧，用类型类和规则调度把硬件逻辑梳理得明明白白！",
	},
	ayase: {
		id: "ayase",
		name: "绫濑",
		jpName: "Ayase",
		work: "RIDDLE JOKER",
		role: "RISC-V 硬件语言 · LLVM Guild",
		accent: "#8f7ef0",
		accentSoft: "rgba(143, 126, 240, 0.16)",
		sprite: "/images/yuzusoft/heroine-ayase.webp",
		chibi: "/images/yuzusoft/chibi-ayase.webp",
		quote: "编译优化和硬件描述语言一样，追求的是丝毫不差的优雅与效率。",
	},
	kanna: {
		id: "kanna",
		name: "栞那",
		jpName: "Kanna",
		work: "星光咖啡馆与死神之蝶",
		role: "角色档案 · 星光指引",
		accent: "#6aa8f2",
		accentSoft: "rgba(106, 168, 242, 0.16)",
		sprite: "/images/yuzusoft/heroine-kanna.webp",
		chibi: "/images/yuzusoft/chibi-kanna.webp",
		quote: "欢迎光临星光档案室。需要我为你泡一杯热茶，再翻开下一章吗？",
	},
	natsume: {
		id: "natsume",
		name: "夏目",
		jpName: "Natsume",
		work: "星光咖啡馆与死神之蝶",
		role: "Cargo Guild · Rust 工具链",
		accent: "#e29d48",
		accentSoft: "rgba(226, 157, 72, 0.16)",
		sprite: "/images/yuzusoft/heroine-natsume.webp",
		chibi: "/images/yuzusoft/chibi-natsume.webp",
		quote: "依赖解析与工作区构建，都已经在店里整理妥当了。",
	},
	noa: {
		id: "noa",
		name: "乃爱",
		jpName: "Noa",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "Chisel 语法 · Scala 硬件构造",
		accent: "#5ba9f5",
		accentSoft: "rgba(91, 169, 245, 0.16)",
		sprite: "/images/yuzusoft/heroine-noa.webp",
		chibi: "/images/yuzusoft/chibi-noa.webp",
		quote: "用参数化生成器来构建电路，感觉就像天使降临般轻松呢！",
	},
	amane: {
		id: "amane",
		name: "天音",
		jpName: "Amane",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "Verilog 语法 · 可综合 RTL",
		accent: "#eb829e",
		accentSoft: "rgba(235, 130, 158, 0.16)",
		sprite: "/images/yuzusoft/heroine-amane.webp",
		chibi: "/images/yuzusoft/chibi-amane.webp",
		quote: "喂，可别把阻塞赋值和非阻塞赋值搞混了哦，好好看我的笔记！",
	},
	kurumi: {
		id: "kurumi",
		name: "来海",
		jpName: "Kurumi",
		work: "天使☆嚣嚣 RE-BOOT!",
		role: "RISC-V 总览 · 委托看板",
		accent: "#f17ea8",
		accentSoft: "rgba(241, 126, 168, 0.16)",
		sprite: "/images/yuzusoft/heroine-kurumi.webp",
		chibi: "/images/yuzusoft/chibi-kurumi.webp",
		quote: "辛苦啦！这份委托的进度和关键细节，我都帮你贴好便签咯～",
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

export function heroineForSeries(
	slugOrTitle: string | undefined,
	index = 0,
): YuzusoftHeroine {
	const key = (slugOrTitle ?? "").toLowerCase();
	if (key.includes("memory") || key.includes("内存"))
		return HEROINE_CAST.murasame;
	if (key.includes("vfs")) return HEROINE_CAST.mako;
	if (key.includes("erofs") || key.includes("fs") || key.includes("文件"))
		return HEROINE_CAST.yoshino;
	if (key.includes("boot") || key.includes("启动")) return HEROINE_CAST.nene;
	if (key.includes("bsv") || key.includes("bluespec"))
		return HEROINE_CAST.nanami;
	if (key.includes("chisel")) return HEROINE_CAST.noa;
	if (key.includes("verilog") || key.includes("systemverilog"))
		return HEROINE_CAST.amane;
	if (key.includes("hdl") || key.includes("硬件设计语言"))
		return HEROINE_CAST.ayase;
	if (key.includes("cpu")) return HEROINE_CAST.meguru;
	if (key.includes("riscv") || key.includes("risc-v"))
		return HEROINE_CAST.kurumi;
	return HEROINE_LIST[Math.abs(index) % HEROINE_LIST.length];
}

export function heroineForArticle(
	slugOrTitle: string | undefined,
	seriesKey: string | undefined,
	index = 0,
): YuzusoftHeroine {
	const combined = `${slugOrTitle ?? ""} ${seriesKey ?? ""}`.toLowerCase();
	if (combined.includes("memory") || combined.includes("物理内存"))
		return HEROINE_CAST.murasame;
	if (combined.includes("vfs")) return HEROINE_CAST.mako;
	if (combined.includes("erofs")) return HEROINE_CAST.yoshino;
	if (combined.includes("boot") || combined.includes("启动"))
		return HEROINE_CAST.nene;
	if (combined.includes("bsv")) return HEROINE_CAST.nanami;
	if (combined.includes("chisel")) return HEROINE_CAST.noa;
	if (combined.includes("verilog")) return HEROINE_CAST.amane;
	if (combined.includes("cpu")) return HEROINE_CAST.meguru;
	if (combined.includes("hdl") || combined.includes("硬件设计语言"))
		return HEROINE_CAST.ayase;
	if (combined.includes("riscv") || combined.includes("risc-v"))
		return HEROINE_CAST.kurumi;
	return HEROINE_LIST[Math.abs(index) % HEROINE_LIST.length];
}

export function thumbForArticle(
	slugOrTitle: string | undefined,
	seriesKey: string | undefined,
	index = 0,
): string {
	const key = `${slugOrTitle ?? ""} ${seriesKey ?? ""}`.toLowerCase();
	if (key.includes("memory") || key.includes("内存")) return SLOT_THUMBS.memory;
	if (key.includes("vfs")) return SLOT_THUMBS.vfs;
	if (key.includes("erofs") || key.includes("文件")) return SLOT_THUMBS.erofs;
	if (key.includes("chisel")) return SLOT_THUMBS.chisel;
	if (key.includes("verilog")) return SLOT_THUMBS.verilog;
	if (key.includes("bsv") || key.includes("riscv") || key.includes("cpu"))
		return SLOT_THUMBS.hardware;
	const pool = Object.values(SLOT_THUMBS);
	return pool[Math.abs(index) % pool.length];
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
