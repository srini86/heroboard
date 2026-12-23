// Shows the sign-in screen until a family is signed in.
import { useEffect, useState } from "react";
import { auth } from "@store";
import App from "./App.jsx";

const COPY = {
  signIn: ["Sign in to your family", "Sign in"],
  signUp: ["Create your family", "Create account"],
  reset: ["Reset your password", "Email me a link"],
  newPassword: ["Choose a new password", "Save password"],
};

function SignIn({ mode, setMode, onDone }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [title, action] = COPY[mode];
  const go = (next) => {
    setMode(next);
    setMessage("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (mode === "signIn") await auth.signIn(email, password);
      else if (mode === "signUp") {
        const { session } = await auth.signUp(email, password);
        if (!session) setMessage("Check your email to confirm your account, then sign in.");
      } else if (mode === "reset") {
        await auth.sendReset(email);
        setMessage("If that email has an account, a reset link is on its way.");
      } else {
        await auth.setPassword(password);
        onDone();
      }
    } catch (error) {
      setMessage(error.message);
    }
    setBusy(false);
  };

  const link = (next, text) => (
    <button type="button" className="mini-btn plain" onClick={() => go(next)}>{text}</button>
  );

  return (
    <div className="app" style={{ justifyContent: "center", padding: 16 }}>
      <form className="card" onSubmit={submit}>
        <div className="title" style={{ textAlign: "center", color: "#1a1a2e" }}>⚡ HeroBoard</div>
        <p className="section-label" style={{ textAlign: "center", margin: "6px 0 16px" }}>{title}</p>
        {mode !== "newPassword" && (
          <div className="form-group">
            <label htmlFor="email">Parent email</label>
            <input id="email" className="form-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        )}
        {mode !== "reset" && (
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" className="form-input" type="password" required minLength={mode === "signIn" ? undefined : 8}
              autoComplete={mode === "signIn" ? "current-password" : "new-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        {message && <p role="status" style={{ fontSize: 13, marginBottom: 10 }}>{message}</p>}
        <button className="btn btn-primary btn-full" disabled={busy}>{action}</button>
        {mode !== "newPassword" && (
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
            {mode === "signIn" ? <>{link("signUp", "Create account")}{link("reset", "Forgot password?")}</> : link("signIn", "← Back to sign in")}
          </div>
        )}
      </form>
    </div>
  );
}

function Family() {
  const [user, setUser] = useState(undefined);
  const [mode, setMode] = useState("signIn");

  useEffect(
    () =>
      auth.onChange((next, event) => {
        setUser(next);
        if (event === "PASSWORD_RECOVERY") setMode("newPassword");
        if (event === "SIGNED_OUT") setMode("signIn");
      }),
    [],
  );

  if (user === undefined) return <div className="empty">Loading HeroBoard…</div>;
  if (!user || mode === "newPassword") return <SignIn mode={mode} setMode={setMode} onDone={() => setMode("signIn")} />;
  // key: nothing from one family's session can carry into another's.
  return <App key={user.id} familyId={user.id} />;
}

export default function Gate() {
  return auth ? <Family /> : <App familyId="demo" />;
}
