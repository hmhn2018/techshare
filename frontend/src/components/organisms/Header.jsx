import { Link } from "react-router-dom";

export default function Header() {
  return (
    <header style={{ padding: "12px 24px", borderBottom: "1px solid #ddd", display: "flex", gap: "16px", alignItems: "center" }}>
      <Link to="/" style={{ fontWeight: "bold", textDecoration: "none", fontSize: "18px" }}>
        TechShare
      </Link>
      <Link to="/">記事一覧</Link>
      <Link to="/new">新規投稿</Link>
    </header>
  );
}
