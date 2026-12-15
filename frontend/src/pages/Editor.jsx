import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL =import.meta.env.VITE_API_URL;

const markdownComponents = {
  h1: ({ children }) => (
    <h1 style={{ fontSize: '22px', fontWeight: 700, margin: '18px 0 10px' }}>
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 style={{ fontSize: '19px', fontWeight: 700, margin: '16px 0 8px' }}>
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '14px 0 6px' }}>
      {children}
    </h3>
  ),
  p: ({ children }) => <p style={{ margin: '0 0 12px' }}>{children}</p>,
  ul: ({ children }) => (
    <ul style={{ margin: '0 0 12px', paddingLeft: '22px' }}>{children}</ul>
  ),
  ol: ({ children }) => (
    <ol style={{ margin: '0 0 12px', paddingLeft: '22px' }}>{children}</ol>
  ),
  li: ({ children }) => <li style={{ marginBottom: '4px' }}>{children}</li>,
  code: ({ inline, children }) =>
    inline ? (
      <code
        style={{
          backgroundColor: '#f3f4f6',
          padding: '2px 6px',
          borderRadius: '4px',
          fontSize: '0.9em',
        }}
      >
        {children}
      </code>
    ) : (
      <pre
        style={{
          backgroundColor: '#1f2937',
          color: '#f9fafb',
          padding: '12px',
          borderRadius: '8px',
          overflowX: 'auto',
          margin: '0 0 12px',
        }}
      >
        <code>{children}</code>
      </pre>
    ),
  blockquote: ({ children }) => (
    <blockquote
      style={{
        borderLeft: '4px solid #d1d5db',
        paddingLeft: '12px',
        color: '#4b5563',
        margin: '0 0 12px',
      }}
    >
      {children}
    </blockquote>
  ),
};

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [previewContent, setPreviewContent] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!isEditMode || !user) return;

    let ignore = false;

    async function fetchArticle() {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_URL}/articles/${id}`);
        if (!res.ok) {
          throw new Error('編集対象の記事が見つかりませんでした');
        }
        const data = await res.json();
        if (!ignore) {
          const loadedContent = data.content || '';
          setTitle(data.title || '');
          setContent(loadedContent);
          setPreviewContent(loadedContent);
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
  }, [id, isEditMode, user]);

  const handleContentChange = (e) => {
    const nextValue = e.target.value;
    setContent(nextValue);
    if (!isComposing && !e.nativeEvent?.isComposing) {
      setPreviewContent(nextValue);
    }
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = (e) => {
    setIsComposing(false);
    setPreviewContent(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('タイトルと本文の両方を入力してください');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      if (isEditMode) {
        const currentRes = await fetch(`${API_URL}/articles/${id}`);
        const currentData = currentRes.ok ? await currentRes.json() : {};
        const res = await fetch(`${API_URL}/articles/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...currentData,
            id,
            title: title.trim(),
            content,
            author: currentData.author || user?.name || 'Tech Taro',
            createdAt: currentData.createdAt || new Date().toISOString().slice(0, 10),
          }),
        });
        if (!res.ok) {
          throw new Error('記事の更新に失敗しました');
        }
        navigate(`/articles/${id}`);
      } else {
        const res = await fetch(`${API_URL}/articles`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: title.trim(),
            content,
            author: user?.name || 'Tech Taro',
            createdAt: new Date().toISOString().slice(0, 10),
          }),
        });
        if (!res.ok) {
          throw new Error('記事の作成に失敗しました');
        }
        const created = await res.json();
        navigate(created?.id ? `/articles/${created.id}` : '/');
      }
    } catch (err) {
      setError(err.message || '保存中にエラーが発生しました');
      setSubmitting(false);
    }
  };

  if (!user) {
    return null;
  }

  if (loading) return <p>読み込み中...</p>;

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        backgroundColor: '#ffffff',
        border: '1px solid #e5e7eb',
        borderRadius: '10px',
        padding: '28px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '22px' }}>
          {isEditMode ? '記事を編集' : '新規記事作成'}
        </h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <Link
            to={isEditMode ? `/articles/${id}` : '/'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '8px 14px',
              color: '#374151',
              textDecoration: 'none',
              fontSize: '14px',
            }}
          >
            キャンセル
          </Link>
          <button
            type="submit"
            disabled={submitting}
            style={{
              backgroundColor: '#2563eb',
              color: '#ffffff',
              padding: '8px 18px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '15px',
            }}
          >
            {submitting ? '保存中...' : isEditMode ? '更新する' : '投稿する'}
          </button>
        </div>
      </div>

      {error && <p style={{ color: '#dc2626', marginBottom: '16px' }}>{error}</p>}

      <div style={{ marginBottom: '16px' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="記事のタイトル"
          style={{
            width: '100%',
            padding: '10px 12px',
            fontSize: '15px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '16px',
          alignItems: 'stretch',
        }}
      >
        <textarea
          rows={16}
          value={content}
          onChange={handleContentChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          placeholder="マークダウンで本文を記述..."
          style={{
            width: '100%',
            minHeight: '360px',
            padding: '12px',
            fontSize: '15px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            boxSizing: 'border-box',
            lineHeight: 1.6,
            resize: 'vertical',
          }}
        />

        <div
          style={{
            minHeight: '360px',
            padding: '12px',
            border: '1px solid #e5e7eb',
            borderRadius: '6px',
            backgroundColor: '#fafafa',
            boxSizing: 'border-box',
            lineHeight: 1.7,
            color: '#1f2937',
            overflowWrap: 'anywhere',
          }}
        >
          {previewContent.trim() ? (
            <ReactMarkdown components={markdownComponents}>{previewContent}</ReactMarkdown>
          ) : (
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>プレビュー領域</span>
          )}
        </div>
      </div>
    </form>
  );
}
