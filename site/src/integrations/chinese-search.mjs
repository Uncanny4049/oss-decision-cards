// 中文搜索补丁。
// Pagefind 建索引时自己切中文词，浏览器搜索时却用 Intl.Segmenter 切词，两边切法不一样，
// 比如搜“结构化并发”只能找到 1 页。这里在 Starlight 建完索引之后，
// 用和浏览器同一种切词（Intl.Segmenter）把页面里的中文先切开、用空格隔开，再重建一次索引。
// 网站页面本身不改，只替换 dist/pagefind/。搜索结果摘要里多出来的空格由 public/search-cjk.js 去掉。
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as pagefind from 'pagefind';

const CJK_RUN = /[㐀-䶿一-鿿豈-﫿]+/g;
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });

export function segmentChinese(text) {
	return text.replace(CJK_RUN, (run) => [...segmenter.segment(run)].map((s) => s.segment).join(' '));
}

function htmlFiles(dir) {
	return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'pagefind' ? [] : htmlFiles(full);
		return entry.name.endsWith('.html') ? [full] : [];
	});
}

// 只改标签之间的文字，不动属性、脚本和样式。
function segmentHtml(html) {
	return html.replace(/(<(script|style)\b[^>]*>[\s\S]*?<\/\2>)|>([^<]+)</g, (match, block, _tag, text) =>
		block ? block : `>${segmentChinese(text)}<`,
	);
}

// 搜“KIP-500”时 Pagefind 会把它当成“kip500”，结果排不到那张卡；
// 这里让搜索框里“字母-数字”的编号按“KIP 500”来搜，和索引里的切法一致。
const QUERY_ANCHOR = 'let filter_only=term===null;term=term??"";';
function patchQuery(file) {
	const js = fs.readFileSync(file, 'utf8');
	if (!js.includes(QUERY_ANCHOR)) throw new Error('Pagefind 版本变了，找不到要改的搜索代码，请检查 chinese-search.mjs');
	fs.writeFileSync(file, js.replace(QUERY_ANCHOR, `${QUERY_ANCHOR}term=term.replace(/([A-Za-z])-(?=[0-9])/g,"$1 ");`));
}

function check(response, logger) {
	if (response.errors.length > 0) {
		for (const error of response.errors) logger.error(`Pagefind: ${error}`);
		throw new Error('重建中文搜索索引失败');
	}
	return response;
}

export default function chineseSearch() {
	return {
		name: 'chinese-search',
		hooks: {
			'astro:build:done': async ({ dir, logger }) => {
				const distDir = fileURLToPath(dir);
				const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-search-'));
				try {
					for (const file of htmlFiles(distDir)) {
						const target = path.join(tmpDir, path.relative(distDir, file));
						fs.mkdirSync(path.dirname(target), { recursive: true });
						fs.writeFileSync(target, segmentHtml(fs.readFileSync(file, 'utf8')));
					}
					const { index } = check(await pagefind.createIndex({}), logger);
					const { page_count } = check(await index.addDirectory({ path: tmpDir }), logger);
					const outputPath = path.join(distDir, 'pagefind');
					fs.rmSync(outputPath, { recursive: true, force: true });
					check(await index.writeFiles({ outputPath }), logger);
					patchQuery(path.join(outputPath, 'pagefind.js'));
					logger.info(`按中文分词重建了搜索索引（${page_count} 页）`);
				} finally {
					await pagefind.close();
					fs.rmSync(tmpDir, { recursive: true, force: true });
				}
			},
		},
	};
}
