// 读取仓库里的卡片，把它们变成结构化数据。网站的内容集合和侧边栏都从这里取数据。
// 只读卡片，不改卡片：[[双链]] 只在生成网页时转换，Obsidian 里照常可用。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const BASE = '/oss-decision-cards';
export const REPO_URL = 'https://github.com/Uncanny4049/oss-decision-cards';

// 网站上出现的目录，按导航顺序。_templates 不上网站。
export const SECTIONS = [
	{ folder: 'kafka', name: 'Kafka', intro: 'Kafka 的设计决策，大多来自 KIP。' },
	{ folder: 'java', name: 'Java', intro: 'Java 的设计决策，大多来自 JEP。' },
	{ folder: 'spring', name: 'Spring 全家桶', intro: 'Spring Framework、Spring Boot 等项目的设计决策。' },
	{ folder: 'go', name: 'Go', intro: 'Go 的设计决策，大多来自 proposal 议题和设计文档。' },
	{ folder: 'releases', name: '版本总览', intro: '每个正式版本一张，列出这一版的全部提案和重要变化。' },
	{ folder: 'hubs', name: '主题卡', intro: '把不同项目里的同类问题放在一起对照。' },
	{ folder: 'sources', name: '来源卡', intro: '每个发布渠道一张，可靠性只在这里评一次。' },
];
const SITE_FOLDERS = new Set(SECTIONS.map((s) => s.folder));
const OTHER_FOLDERS = ['_templates'];

export const PROJECT_NAMES = { kafka: 'Kafka', java: 'Java', spring: 'Spring', go: 'Go' };
export const FIELD_NAMES = {
	type: '类型', project: '项目', id: '编号', status: '状态', proposed: '提出', decided: '决定',
	versions: '版本', version: '版本', released: '发布日期', topics: '主题', sources: '来源',
	rating: '评级', recorded: '写卡日期', review_after: '复查时间', publisher: '发布方',
	kind: '渠道类型', reliability: '可靠性',
};

const LINK = /\[\[([^[\]|#]+)(?:\|([^[\]]+))?\]\]/g;

export const naturalKey = (a, b) => a.localeCompare(b, 'en', { numeric: true });

/** 解析卡片开头的 front matter，保留行尾 # 注释（很多“未核实”说明写在注释里）。 */
export function splitFrontMatter(text) {
	if (!text.startsWith('---\n')) return { fields: {}, notes: {}, order: [], body: text };
	const end = text.indexOf('\n---\n', 4);
	if (end < 0) return { fields: {}, notes: {}, order: [], body: text };
	const block = text.slice(4, end);
	const body = text.slice(end + 5);
	const fields = {};
	const notes = {};
	const order = [];
	let key = null;
	for (const line of block.split('\n')) {
		const item = line.match(/^\s+-\s+(.*)$/);
		if (item && key) {
			fields[key].push(unquote(item[1]));
			continue;
		}
		const kv = line.match(/^([A-Za-z_]+):\s*(.*)$/);
		if (!kv) continue;
		key = kv[1];
		let value = kv[2];
		if (value.includes('#') && !value.trim().startsWith('"')) {
			const i = value.indexOf('#');
			const note = value.slice(i + 1).trim();
			if (note) notes[key] = note;
			value = value.slice(0, i);
		}
		value = unquote(value);
		fields[key] = value ? [value] : [];
		order.push(key);
	}
	return { fields, notes, order, body };
}

function unquote(value) {
	value = value.trim();
	if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
	return value;
}

/** 读出所有卡片。返回 Map：卡片文件名（不含 .md）→ 卡片数据。 */
export function loadCards() {
	const cards = new Map();
	for (const folder of [...SITE_FOLDERS, ...OTHER_FOLDERS]) {
		const dir = path.join(ROOT, folder);
		if (!fs.existsSync(dir)) continue;
		for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort(naturalKey)) {
			const stem = file.slice(0, -3);
			const filePath = path.join(dir, file);
			const raw = fs.readFileSync(filePath, 'utf8');
			const { fields, notes, order, body } = splitFrontMatter(raw);
			const { title, rest } = takeTitle(body, fields.title?.[0] ?? stem);
			cards.set(stem, {
				stem, folder, filePath, fields, notes, order, title, body: rest,
				onSite: SITE_FOLDERS.has(folder),
				repoPath: `${folder}/${file}`,
			});
		}
	}
	return cards;
}

/** 正文第一行的 # 标题由页面模板显示，这里拿掉，免得重复。 */
export function takeTitle(body, fallback) {
	const text = body.replace(/^\n+/, '');
	const m = text.match(/^# (.+)\n?/);
	if (!m) return { title: fallback, rest: text };
	return { title: m[1].trim(), rest: text.slice(m[0].length).replace(/^\n+/, '') };
}

export function cardUrl(card) {
	if (!card.onSite) return `${REPO_URL}/blob/main/${encodeURI(card.repoPath)}`;
	return `${BASE}/${card.folder}/${encodeURI(card.stem)}/`;
}

/** 把一段文字里的 [[双链]] 换成链接；行内代码和代码块里的不动。 */
export function convertLinks(text, cards, { html = false, onLink } = {}) {
	const out = [];
	let fence = false;
	for (const line of text.split('\n')) {
		if (/^\s*(```|~~~)/.test(line)) {
			fence = !fence;
			out.push(line);
			continue;
		}
		if (fence) {
			out.push(line);
			continue;
		}
		out.push(
			line
				.split(/(`[^`]*`)/)
				.map((part) =>
					part.startsWith('`')
						? part
						: part.replace(LINK, (_, rawStem, rawLabel) => {
								const stem = rawStem.trim();
								const label = (rawLabel ?? rawStem).trim();
								const card = cards.get(stem);
								if (!card) return label;
								onLink?.(stem);
								const url = cardUrl(card);
								return html ? `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>` : `[${label}](${url})`;
							}),
				)
				.join(''),
		);
	}
	return out.join('\n');
}

export function escapeHtml(s) {
	return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 每张卡被哪些卡链接：卡片文件名 → 链接它的卡片文件名列表。 */
export function backlinks(cards) {
	const map = new Map();
	for (const card of cards.values()) {
		if (!card.onSite) continue;
		const seen = new Set();
		const record = (stem) => {
			if (stem === card.stem || seen.has(stem)) return;
			seen.add(stem);
			if (!map.has(stem)) map.set(stem, []);
			map.get(stem).push(card.stem);
		};
		const allValues = Object.values(card.fields).flat().join('\n');
		convertLinks(card.body, cards, { onLink: record });
		convertLinks(allValues, cards, { onLink: record });
	}
	return map;
}

/** 侧边栏里显示的短名字。正文标题是完整的一句话，太长不适合放在目录里。 */
export function navLabel(card) {
	if (card.folder === 'hubs') return card.stem.replace(/^主题-/, '');
	if (card.folder === 'sources') return card.stem.replace(/^来源-/, '').replace('-', ' ');
	if (card.folder === 'spring') return card.stem.replaceAll('-', ' ');
	return card.stem;
}

/** 卡片的项目：front matter 里有就用，来源卡从文件名里取。 */
export function projectOf(card) {
	const p = card.fields.project?.[0];
	if (p) return p;
	const m = card.stem.match(/^来源-([A-Za-z]+)/);
	return m ? m[1].toLowerCase() : '';
}

export function sectionCards(cards, folder) {
	return [...cards.values()].filter((c) => c.folder === folder);
}
