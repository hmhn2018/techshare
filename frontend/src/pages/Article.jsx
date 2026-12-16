import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const markdownComponents = {
  h1: ({ children }) => (
    <h2 style={{ fontSize: '22px', margin: '24px 0 12px', color: '#111827' }}>
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h3 style={{ fontSize: '19px', margin: '20px 0 10px', color: '#111827' }}>
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 style={{ fontSize: '16px', margin: '18px 0 8px', color: '#111827' }}>
      {children}
    </h4>
  ),
  p: ({ children }) => <p style={{ margin: '0 0 14px' }}>{children}</p>,
  ul: ({ children }) => (
    <ul style={{ margin: '0 0 14px', paddingLeft: '24px' }}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol style={{ margin: '0 0 14px', paddingLeft: '24px' }}>{children}</ol>
  ),
  blockquote: ({ children }) => (
    <blockquote
      style={{
        margin: '0 0 14px',
        padding: '8px 16px',
        borderLeft: '4px solid #d1d5db',
        backgroundColor: '#f9fafb',
        color: '#374151',
      }}
    >
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre
      style={{
        margin: '0 0 14px',
        padding: '14px',
        borderRadius: '8px',
        backgroundColor: '#111827',
        color: '#f9fafb',
        overflowX: 'auto',
        fontSize: '14px',
      }}
    >
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code
      style={{
        backgroundColor: '#f3f4f6',
        padding: '2px 6px',
        borderRadius: '4px',
        fontSize: '0.92em',
      }}
    >
      {children}
    </code>
  ),
};

export default function Article() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function fetchArticle() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_URL}/articles/${id}`);
        if (!res.ok) {
          throw new Error('記事が見つかりませんでした');
        }
        const data = await res.json();
        if (!ignore) {
          setArticle(data);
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

    fetchArticle();
    return () => {
      ignore = true;
    };
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('この記事を削除しますか？')) return;

    try {
      setDeleting(true);
      const res = await fetch(`${API_URL}/articles/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('削除に失敗しました');
      }
      navigate('/');
    } catch (err) {
      alert(err.message || '削除中にエラーが発生しました');
      setDeleting(false);
    }
  };

  if (loading) return <p>読み込み中...</p>;
  if (error) {
    return (
      <div>
        <p style={{ color: '#dc2626' }}>{error}</p>
        <Link to="/">一覧へ戻る</Link>
      </div>
    );
  }
  if (!article) return null;

  return (
    <article
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '10px',
        padding: '28px',
      }}
    >
      <div style={{ marginBottom: '16px' }}>
        <Link
          to="/"
          style={{ fontSize: '14px', color: '#2563eb', textDecoration: 'none' }}
        >
          ← 記事一覧へ戻る
        </Link>
      </div>

      <h1 style={{ margin: '0 0 12px', fontSize: '26px', color: '#111827' }}>
        {article.title}
      </h1>

      <p style={{ margin: '0 0 24px', fontSize: '14px', color: '#6b7280' }}>
        投稿者: {article.author || 'Tech Taro'}
        {article.createdAt ? ` / 作成日: ${article.createdAt}` : ''}
      </p>

      {user && user.name === article.author && (
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
          <Link
            to={`/edit/${article.id}`}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              padding: '8px 16px',
              borderRadius: '6px',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            編集
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            style={{
              backgroundColor: '#dc2626',
              color: '#ffffff',
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '14px',
            }}
          >
            {deleting ? '削除中...' : '削除'}
          </button>
        </div>
      )}

      <div style={{ lineHeight: 1.75, color: '#1f2937' }}>
        <ReactMarkdown components={markdownComponents}>
          {article.content || ''}
        </ReactMarkdown>
      </div>
    </article>
  );
}
