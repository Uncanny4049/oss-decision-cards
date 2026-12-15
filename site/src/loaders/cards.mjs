// 内容集合的加载器：把仓库里的每张卡片变成一条带类型的数据，再渲染成网页正文。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
	FIELD_NAMES, PROJECT_NAMES, REPO_URL, ROOT, SECTIONS,
	backlinks, cardUrl, convertLinks, escapeHtml, loadCards, projectOf, sectionCards, takeTitle,
} from '../../lib/cards.mjs';

const first = (card, key) => card.fields[key]?.[0] ?? '';
const linkedStems = (values) =>
	(values ?? []).map((v) => v.match(/\[\[([^[\]|#]+)/)?.[1]?.trim()).filter(Boolean);

/** 卡片的结构化数据：列表页、筛选页和 cards.json 都用它。 */
export function cardData(card) {
	return {
		stem: card.stem,
		folder: card.folder,
		url: cardUrl(card),
		type: first(card, 'type'),
		project: projectOf(card),
		id: first(card, 'id') || card.stem,
		status: first(card, 'status'),
		rating: first(card, 'rating') || first(card, 'reliability'),
		proposed: first(card, 'proposed'),
		decided: first(card, 'decided'),
		released: first(card, 'released'),
		version: first(card, 'version'),
		recorded: first(card, 'recorded'),
		reviewAfter: first(card, 'review_after'),
		topics: linkedStems(card.fields.topics),
		sources: linkedStems(card.fields.sources),
		notes: card.notes,
	};
}

function infoBox(card, cards) {
	const rows = [];
	for (const key of card.order) {
		if (key === 'title') continue;
		let values = (card.fields[key] ?? []).filter(Boolean);
		if (!values.length) continue;
		if (key === 'project') values = values.map((v) => PROJECT_NAMES[v] ?? v);
		let html = values.map((v) => convertLinks(escapeHtml(v), cards, { html: true })).join('、');
		if (card.notes[key]) html += `<span class="card-info__note">（${escapeHtml(card.notes[key])}）</span>`;
		// 编号在搜索里加权，搜“KIP-500”时这张卡排在最前面。
		const weight = key === 'id' ? ' data-pagefind-weight="10"' : '';
		rows.push(`<dt>${escapeHtml(FIELD_NAMES[key] ?? key)}</dt><dd${weight}>${html}</dd>`);
	}
	if (!rows.length) return '';
	return `<div class="card-info"><div class="card-info__title">卡片信息</div><dl>${rows.join('')}</dl></div>`;
}

function backlinkList(stems, cards) {
	return stems
		.map((s) => cards.get(s))
		.sort((a, b) => a.folder.localeCompare(b.folder) || a.stem.localeCompare(b.stem, 'en', { numeric: true }))
		.map((c) => `- [${c.title}](${cardUrl(c)})`)
		.join('\n');
}

function cardBody(card, cards, links) {
	let body = convertLinks(card.body, cards);
	const from = links.get(card.stem) ?? [];
	if (from.length) {
		const list = backlinkList(from, cards);
		const placeholder = /(## 引用这个来源的卡片\n)（[^\n]*反向链接[^\n]*）/;
		if (placeholder.test(body)) body = body.replace(placeholder, `$1${list}`);
		else body = `${body.trimEnd()}\n\n## 引用这张卡的卡片\n${list}\n`;
	}
	return `${infoBox(card, cards)}\n\n${body}`;
}

const cell = (s) => String(s ?? '').replaceAll('|', '\\|');

function sectionBody(section, cards) {
	const list = sectionCards(cards, section.folder);
	const lines = [section.intro, ''];
	const table = (items, withStatus) => {
		const head = withStatus ? '| 编号 | 决策 | 状态 | 评级 |\n| --- | --- | --- | --- |' : '| 卡片 | 说明 |\n| --- | --- |';
		const rows = items.map((c) => {
			const d = cardData(c);
			return withStatus
				? `| ${cell(d.id)} | [${cell(c.title)}](${d.url}) | ${cell(d.status)} | ${cell(d.rating)} |`
				: `| [${cell(c.stem.replace(/^(主题|来源)-/, ''))}](${d.url}) | ${cell(c.title)} |`;
		});
		return [head, ...rows].join('\n');
	};
	if (section.folder === 'releases' || section.folder === 'sources') {
		const groups = new Map();
		for (const c of list) {
			const p = projectOf(c);
			if (!groups.has(p)) groups.set(p, []);
			groups.get(p).push(c);
		}
		for (const [p, items] of groups) lines.push(`## ${PROJECT_NAMES[p] ?? p}`, '', table(items, false), '');
	} else if (section.folder === 'hubs') {
		lines.push(table(list, false));
	} else {
		lines.push(table(list, true));
	}
	lines.push('', `想按项目、状态、评级筛选所有卡片，可以用[全部卡片](/oss-decision-cards/all/)页。`);
	return lines.join('\n');
}

function homeBody(cards) {
	const raw = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
	let { rest } = takeTitle(raw, '');
	rest = rest
		.replace(
			'用 Obsidian 打开这个文件夹即可阅读，卡片之间用 `[[双链]]` 连接',
			'这个网站由仓库里的卡片自动生成，可以直接点链接阅读、用顶部搜索框全文搜索，也可以在[全部卡片](/oss-decision-cards/all/)页按项目、状态、评级筛选；也可以用 Obsidian 打开仓库，卡片之间用 `[[双链]]` 连接',
		)
		.replace('GitHub 网页上双链不会变成可点的链接，建议在 Obsidian 里看。', '');
	return convertLinks(rest, cards);
}

export function cardsLoader() {
	return {
		name: 'oss-decision-cards-loader',
		load: async ({ store, parseData, renderMarkdown, generateDigest, logger, watcher, config }) => {
			const siteRoot = fileURLToPath(config.root);
			const cards = loadCards();
			const links = backlinks(cards);
			store.clear();

			const add = async ({ id, title, body, filePath: absPath, card, editUrl }) => {
				const filePath = absPath ? path.relative(siteRoot, absPath).split(path.sep).join('/') : undefined;
				const data = await parseData({ id, data: { title, editUrl, card }, filePath });
				const rendered = await renderMarkdown(body, { fileURL: absPath ? pathToFileURL(absPath) : undefined });
				store.set({ id, data, body, rendered, digest: generateDigest(body + JSON.stringify(data)), filePath });
			};

			await add({
				id: 'index',
				title: '开源项目设计决策卡片盒',
				body: homeBody(cards),
				filePath: path.join(ROOT, 'README.md'),
				editUrl: `${REPO_URL}/edit/main/README.md`,
			});
			for (const section of SECTIONS) {
				const count = sectionCards(cards, section.folder).length;
				if (!count) continue;
				await add({ id: section.folder, title: `${section.name}（${count} 张）`, body: sectionBody(section, cards), editUrl: false });
			}
			let n = 0;
			for (const card of cards.values()) {
				if (!card.onSite) continue;
				await add({
					id: `${card.folder}/${card.stem}`,
					title: card.title,
					body: cardBody(card, cards, links),
					filePath: card.filePath,
					card: cardData(card),
					editUrl: `${REPO_URL}/edit/main/${encodeURI(card.repoPath)}`,
				});
				n++;
			}
			logger.info(`载入了 ${n} 张卡片`);

			// 本地预览时，改了卡片就重新载入。
			if (watcher) {
				const dirs = [...SECTIONS.map((s) => path.join(ROOT, s.folder)), path.join(ROOT, 'README.md')];
				watcher.add(dirs);
			}
		},
	};
}
