import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useSearch } from '../hooks/useSearch';

const API_URL = import.meta.env.VITE_API_URL =import.meta.env.VITE_API_URL;

function stripMarkdown(text = '') {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n+/g, ' ')
    .trim();
}

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { searchQuery, setSearchQuery, filteredArticles } = useSearch(articles);

  useEffect(() => {
    let ignore = false;

    async function fetchArticles() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_URL}/articles`);
        if (!res.ok) {
          throw new Error('記事の取得に失敗しました');
        }
        const data = await res.json();
        if (!ignore) {
          setArticles(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || '読み込みエラーが発生しました');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchArticles();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="キーワードで検索（タイトル・本文）"
          style={{
            width: '100%',
            maxWidth: '480px',
            padding: '10px 14px',
            fontSize: '15px',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            backgroundColor: '#ffffff',
          }}
        />
      </div>

      {loading && <p>読み込み中...</p>}
      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && filteredArticles.length === 0 && (
        <p style={{ color: '#6b7280' }}>記事が見つかりません</p>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {filteredArticles.map((article) => (
          <Link
            key={article.id}
            to={`/articles/${article.id}`}
            style={{
              display: 'block',
              padding: '20px',
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '10px',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: '18px', color: '#111827' }}>
              {article.title}
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: '14px', color: '#6b7280' }}>
              投稿者: {article.author || 'Tech Taro'}
              {article.createdAt ? ` / 作成日: ${article.createdAt}` : ''}
            </p>
            <p
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#374151',
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {stripMarkdown(article.content)}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
