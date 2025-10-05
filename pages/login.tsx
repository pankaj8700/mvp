import { useState } from "react";
import Router from "next/router";

export default function Login() {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [signup, setSignup] = useState(false);
  async function handleAuth() {
    const res = await fetch("/api/auth", {
      method: "POST",
      body: JSON.stringify({ email, password: pw, action: signup ? "signup" : "login" }),
      headers: { "Content-Type": "application/json" }
    });
    const data = await res.json();
    if (data.ok) Router.push({ pathname: "/vault", query: { email, passphrase: pw } });
    else alert(data.error);
  }
  return (
    <div>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={pw} onChange={e => setPw(e.target.value)} placeholder="Password" />
      <button onClick={handleAuth}>{signup ? "Sign up" : "Login"}</button>
      <span onClick={() => setSignup(!signup)}>{signup ? "Go to login" : "Create account"}</span>
    </div>
  );
}
