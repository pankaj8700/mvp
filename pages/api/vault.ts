import type { NextApiRequest, NextApiResponse } from "next";
import { getDb } from "../../lib/db";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const db = await getDb();
  const { email, action, item, id, query } = req.body;

  if (!email) return res.status(401).json({ error: "Auth required" });
  const vault = db.collection("vault");

  if (action === "add") {
    await vault.insertOne({ email, ...item });
    return res.json({ ok: true });
  }
  if (action === "list") {
    const items = await vault.find({ email }).toArray();
    return res.json(items);
  }
  if (action === "delete") {
    await vault.deleteOne({ email, _id: id });
    return res.json({ ok: true });
  }
  if (action === "edit") {
    await vault.updateOne({ email, _id: id }, { $set: { ...item } });
    return res.json({ ok: true });
  }
  if (action === "search") {
    const regex = new RegExp(query, "i");
    const items = await vault.find({ email, title: { $regex: regex } }).toArray();
    return res.json(items);
  }
  res.status(400).json({ error: "Unknown action" });
}
