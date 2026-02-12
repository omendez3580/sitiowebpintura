import React, { useEffect, useState } from "react";
import PinturaProSite from "./PinturaProSite";

type AuthResp = { ok?: boolean; is_admin?: boolean; error?: string };

export default function AdminGate() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [user, setUser] = useState("admin");
  const [pass, setPass] = useState("");

  async function check() {
    try {
      const r = await fetch("/api/auth.php", {
        credentials: "include",
        cache: "no-store",
        headers: { "X-Requested-With": "XMLHttpRequest" },
      });
      const j = (await r.json()) as AuthResp;
      setAuthed(Boolean(j.is_admin));
    } catch {
      setAuthed(false);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    check();
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();

    const r = await fetch("/api/login.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      credentials: "include",
      cache: "no-store",
      body: JSON.stringify({ user: user.trim(), password: pass }),
    });

    if (r.ok) {
      // confirma sesión
      await check();
      setPass("");
      if (!authed) {
        // si check() aún no actualiza por timing, forzamos true al menos visualmente
        setAuthed(true);
      }
    } else {
      alert("Usuario o contraseña incorrectos");
    }
  }

  async function logout() {
    await fetch("/api/logout.php", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
    setAuthed(false);
  }

  if (loading) return <div style={{ padding: 20 }}>Cargando...</div>;

  if (!authed) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}>
        <form
          onSubmit={login}
          style={{
            width: "100%",
            maxWidth: 420,
            border: "1px solid #333",
            borderRadius: 16,
            padding: 18,
            background: "#0b0b0b",
            color: "#fff",
          }}
        >
          <h2 style={{ margin: 0, marginBottom: 12 }}>Acceso administrador</h2>

          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="Usuario"
            style={{ width: "100%", padding: 10, marginBottom: 10 }}
          />

          <input
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            placeholder="Contraseña"
            type="password"
            style={{ width: "100%", padding: 10, marginBottom: 10 }}
          />

          <button type="submit" style={{ width: "100%", padding: 10 }}>
            Entrar
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <PinturaProSite showAdminControls={true} />
      <button
        onClick={logout}
        style={{
          position: "fixed",
          right: 16,
          bottom: 16,
          padding: "10px 12px",
          borderRadius: 12,
          border: "1px solid #333",
          background: "#111",
          color: "#fff",
          cursor: "pointer",
        }}
      >
        Cerrar sesión
      </button>
    </div>
  );
}
