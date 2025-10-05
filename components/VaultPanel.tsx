import React, { useEffect, useState } from "react";
import { deriveKey, encrypt, decrypt } from "../lib/crypto";

interface VaultItem {
  _id: string;
  title: string;
  username: string;
  password: { iv: number[]; ciphertext: number[] };
  url: string;
  notes: { iv: number[]; ciphertext: number[] };
}

export default function VaultPanel({ email, passphrase }: { email: string; passphrase: string }) {
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [items, setItems] = useState<VaultItem[]>([]);
  const [form, setForm] = useState({ title: "", username: "", password: "", url: "", notes: "" });
  const [search, setSearch] = useState("");
  const [copyTimer, setCopyTimer] = useState<NodeJS.Timeout | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    deriveKey(passphrase).then(setKey);
  }, [passphrase]);

  const fetchItems = async () => {
    const res = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, action: "list" }),
    });
    const data: VaultItem[] = await res.json();
    setItems(data);
  };

  useEffect(() => {
    if (key) fetchItems();
  }, [key]);

  const handleAdd = async () => {
    if (!key) return;
    const encryptedPass = await encrypt(form.password, key);
    const encryptedNotes = await encrypt(form.notes, key);
    const newItem = {
      title: form.title,
      username: form.username,
      password: encryptedPass,
      url: form.url,
      notes: encryptedNotes,
    };

    await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, action: "add", item: newItem }),
    });
    setForm({ title: "", username: "", password: "", url: "", notes: "" });
    fetchItems();
  };

  const handleCopy = async (item: VaultItem) => {
    if (!key) return;
    const decryptedPass = await decrypt(item.password, key);
    navigator.clipboard.writeText(decryptedPass);
    setCopied(true);
    if (copyTimer) clearTimeout(copyTimer);
    const timer = setTimeout(() => {
      navigator.clipboard.writeText("");
      setCopied(false);
    }, 15000);
    setCopyTimer(timer);
  };

  const handleSearch = async () => {
    const res = await fetch("/api/vault", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, action: "search", query: search }),
    });
    const data: VaultItem[] = await res.json();
    setItems(data);
  };

  return (
    <div>
      <h2>Your Vault</h2>
      <div>
        <input placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <input placeholder="Username" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
        <input placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        <input placeholder="URL" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} />
        <input placeholder="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
        <button onClick={handleAdd}>Save</button>
      </div>
      <div>
        <input placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
        <button onClick={handleSearch}>Search</button>
      </div>
      <table border={1} cellPadding={8} cellSpacing={0}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Username</th>
            <th>Password</th>
            <th>URL</th>
            <th>Notes</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item._id}>
              <td>{item.title}</td>
              <td>{item.username}</td>
              <td>
                <button onClick={() => handleCopy(item)}>Copy</button>
                {copied && <span style={{ marginLeft: 10 }}>Copied (clears in 15s)</span>}
              </td>
              <td><a href={item.url} target="_blank" rel="noreferrer">{item.url}</a></td>
              <td>{item.notes ? "[encrypted]" : ""}</td>
              <td>
                {/* You can add edit/delete actions here */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
