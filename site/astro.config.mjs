// 网站配置。卡片原稿在仓库根目录的 kafka/、java/ 等文件夹里，这里只负责把它们生成网站。
// 本地预览：cd site && npm ci && npm run dev
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import chineseSearch from './src/integrations/chinese-search.mjs';
import { BASE, REPO_URL, SECTIONS, loadCards, navLabel, sectionCards } from './lib/cards.mjs';

const cards = loadCards();
// 脚本地址带上内容指纹，改了脚本浏览器就不会用旧的缓存。
const searchScriptVersion = createHash('sha256').update(readFileSync(new URL('./public/search-cjk.js', import.meta.url))).digest('hex').slice(0, 8);

const sidebar = [
	{ label: '首页', link: '/' },
	{ label: '全部卡片（可筛选）', link: '/all/' },
	...SECTIONS.map((section) => {
		const list = sectionCards(cards, section.folder);
		return {
			label: `${section.name}（${list.length}）`,
			collapsed: true,
			items: [
				{ label: '目录', slug: section.folder },
				...list.map((card) => ({ label: navLabel(card), slug: `${card.folder}/${card.stem}` })),
			],
		};
	}),
];

export default defineConfig({
	site: 'https://uncanny4049.github.io',
	base: '/oss-decision-cards',
	trailingSlash: 'always',
	integrations: [
		starlight({
			title: '开源项目设计决策卡片盒',
			description: '记录 Kafka、Spring 全家桶、Go 和 Java 在关键时刻的设计决策：遇到什么问题、考虑过哪些方案、最后怎么选、为什么。',
			defaultLocale: 'root',
			locales: { root: { label: '简体中文', lang: 'zh-CN' } },
			social: [{ icon: 'github', label: 'GitHub', href: REPO_URL }],
			sidebar,
			customCss: ['./src/styles/cards.css'],
			lastUpdated: false,
			pagination: true,
			head: [{ tag: 'script', attrs: { src: `${BASE}/search-cjk.js?v=${searchScriptVersion}`, defer: true } }],
		}),
		// 必须放在 starlight 后面：等它建完索引再按中文分词重建。
		chineseSearch(),
	],
});
