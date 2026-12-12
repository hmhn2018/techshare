import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;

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
          setTitle(data.title || '');
          setContent(data.content || '');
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
  }, [id, isEditMode]);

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
    return (
      <div
        style={{
          backgroundColor: '#ffffff',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          padding: '24px',
        }}
      >
        <p style={{ margin: '0 0 16px' }}>
          記事の作成・編集を行うにはログインが必要です。
        </p>
        <button
          type="button"
          onClick={login}
          style={{
            backgroundColor: '#111827',
            color: '#ffffff',
            padding: '8px 16px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            marginRight: '12px',
          }}
        >
          ログイン
        </button>
        <Link to="/" style={{ color: '#2563eb' }}>
          一覧へ戻る
        </Link>
      </div>
    );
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
      <h1 style={{ margin: '0 0 20px', fontSize: '22px' }}>
        {isEditMode ? '記事を編集' : '新規記事作成'}
      </h1>

      {error && <p style={{ color: '#dc2626', marginBottom: '16px' }}>{error}</p>}

      <div style={{ marginBottom: '16px' }}>
        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>
          タイトル
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="記事タイトルを入力"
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

      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>
          本文（Markdown対応）
        </label>
        <textarea
          rows={12}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="## 見出し&#10;- リスト項目&#10;&#10;本文を入力..."
          style={{
            width: '100%',
            padding: '10px 12px',
            fontSize: '15px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            boxSizing: 'border-box',
            lineHeight: 1.6,
          }}
        />
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button
          type="submit"
          disabled={submitting}
          style={{
            backgroundColor: '#2563eb',
            color: '#ffffff',
            padding: '10px 20px',
            borderRadius: '6px',
            border: 'none',
            cursor: 'pointer',
            fontSize: '15px',
          }}
        >
          {submitting ? '保存中...' : isEditMode ? '更新する' : '投稿する'}
        </button>
        <Link
          to={isEditMode ? `/articles/${id}` : '/'}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '10px 16px',
            color: '#374151',
            textDecoration: 'none',
          }}
        >
          キャンセル
        </Link>
      </div>
    </form>
  );
}