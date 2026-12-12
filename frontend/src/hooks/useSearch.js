import { useState, useMemo } from 'react';

export function useSearch(articles = []) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return articles;

    return articles.filter((article) => {
      const title = (article.title || '').toLowerCase();
      const content = (article.content || '').toLowerCase();
      return title.includes(q) || content.includes(q);
    });
  }, [articles, searchQuery]);

  return {
    searchQuery,
    setSearchQuery,
    filteredArticles,
  };
}
