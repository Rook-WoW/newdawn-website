export const slugify = (text) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');

export const uniqueSlug = (db, base, excludeId = null) => {
    let slug = base || 'post';
    let n = 0;
    for (;;) {
        const candidate = n === 0 ? slug : `${slug}-${n}`;
        const row = db
            .prepare('SELECT id FROM news_posts WHERE slug = ?')
            .get(candidate);
        if (!row || (excludeId && row.id === excludeId)) return candidate;
        n += 1;
    }
};
