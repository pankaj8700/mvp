import type { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import { getDb } from "../../lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = await getDb();
  const { email, password, action } = req.body;
  if (!email || !password) return res.status(400).json({ error: "Email and password required" });

  if (action === "signup") {
    const exists = await db.collection("users").findOne({ email });
    if (exists) return res.status(400).json({ error: "Email exists" });
    const hash = await bcrypt.hash(password, 12);
    await db.collection("users").insertOne({ email, password: hash });
    return res.json({ ok: true });
  }
  if (action === "login") {
    const user = await db.collection("users").findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(403).json({ error: "Invalid credentials" });
    return res.json({ ok: true });
  }
  res.status(400).json({ error: "Unknown action" });
}
