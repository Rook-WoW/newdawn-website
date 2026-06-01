const TAG_GRADIENT = {
    patch: 'linear-gradient(135deg, #2a1a08 0%, #4a3010 100%)',
    update: 'linear-gradient(135deg, #1a2838 0%, #2a4060 100%)',
    event: 'linear-gradient(135deg, #2a1a3a 0%, #4a2860 100%)',
    launch: 'linear-gradient(135deg, #1a3a2a 0%, #2a5040 100%)',
};

export const tagKey = (tag) => (tag ?? 'update').toLowerCase();

export const newsImageStyle = (post) => {
    if (post?.image) {
        return { backgroundImage: `url(${post.image})` };
    }
    const key = tagKey(post?.tag);
    return { background: TAG_GRADIENT[key] ?? TAG_GRADIENT.update };
};

export const formatNewsDate = (dateStr) => {
    if (!dateStr) return '';
    try {
        const d = new Date(`${dateStr}T12:00:00`);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    } catch {
        return dateStr;
    }
};
