// 搜索索引里的中文词之间加了空格（见 src/integrations/chinese-search.mjs），
// 这里把搜索结果标题和摘要里中文之间的空格去掉，读起来和原文一样。
(() => {
	const CJK = '\\u3000-\\u303f\\u3400-\\u4dbf\\u4e00-\\u9fff\\uf900-\\ufaff\\uff00-\\uffef';
	const gap = new RegExp(`([${CJK}])((?:<\\/?mark>)?) +((?:<\\/?mark>)?)(?=[${CJK}])`, 'g');
	const selector = '.pagefind-ui__result-title, .pagefind-ui__result-excerpt, .pagefind-ui__result-link';
	const tidy = (el) => {
		const before = el.innerHTML;
		let after = before;
		for (let i = 0; i < 3; i++) after = after.replace(gap, '$1$2$3');
		if (after !== before) el.innerHTML = after;
	};
	const run = (root) => root.querySelectorAll?.(selector).forEach(tidy);
	const start = () => {
		const target = document.querySelector('site-search') || document.body;
		new MutationObserver((records) => {
			for (const r of records) {
				const node = r.target.nodeType === 1 ? r.target : r.target.parentElement;
				if (!node) continue;
				const hit = node.closest?.(selector);
				if (hit) tidy(hit);
				else run(node);
			}
		}).observe(target, { childList: true, subtree: true, characterData: true });
	};
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
	else start();
})();
