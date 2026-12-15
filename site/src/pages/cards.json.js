// 全部卡片的结构化数据：/oss-decision-cards/cards.json
import { getCollection } from 'astro:content';

export async function GET() {
	const entries = await getCollection('docs', (e) => e.data.card);
	const cards = entries.map((e) => ({ title: e.data.title, ...e.data.card }));
	return new Response(JSON.stringify({ count: cards.length, cards }, null, 2), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
	});
}
