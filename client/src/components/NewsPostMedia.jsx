import React from 'react';
import { newsImageStyle } from '../utils/newsDisplay';

/**
 * Image-first news media (Ascension-style card header).
 */
const NewsPostMedia = ({ post, className = '' }) => (
    <div
        className={`news-post-media ${className}`.trim()}
        style={newsImageStyle(post)}
        role="img"
        aria-label={post.image ? post.title : `${post.tag} news`}
    />
);

export default NewsPostMedia;
