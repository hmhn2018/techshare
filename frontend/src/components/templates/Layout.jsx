import { Outlet, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Layout() {
  const { user, login, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e5e7eb',
          padding: '16px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link
          to="/"
          style={{
            fontSize: '20px',
            fontWeight: 'bold',
            color: '#2563eb',
            textDecoration: 'none',
          }}
        >
          TechShare
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {user ? (
            <>
              <span style={{ fontSize: '14px', color: '#4b5563' }}>
                ようこそ、{user.name}さん
              </span>
              <Link
                to="/create"
                style={{
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  padding: '8px 16px',
                  borderRadius: '6px',
                  textDecoration: 'none',
                }}
              >
                記事を書く
              </Link>
              <button
                type="button"
                onClick={logout}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  cursor: 'pointer',
                }}
              >
                ログアウト
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={login}
              style={{
                backgroundColor: '#1f2937',
                color: '#ffffff',
                padding: '8px 16px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              ログイン
            </button>
          )}
        </div>
      </header>

      <main style={{ maxWidth: '1024px', margin: '0 auto', padding: '32px 16px' }}>
        <Outlet />
      </main>
    </div>
  );
}
