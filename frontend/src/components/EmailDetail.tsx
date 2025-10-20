


import { useState } from "react";
import api from "../api";


type EmailSource = {
  id?: string;
  subject?: string;
  body?: string;
  text?: string;
  from?: string;
  date?: string | number;
  aiCategory?: string;
};

type EmailHit = { _id: string; _source: EmailSource } | EmailSource | null;

function isHit(x: unknown): x is { _id: string; _source: EmailSource } {
  return !!x && typeof x === "object" && "_source" in (x as Record<string, unknown>);
}

export default function EmailDetail({ email }: { email: EmailHit }) {
  const e: EmailSource | null = email
    ? isHit(email)
      ? { id: email._id, ...email._source }
      : email
    : null;

  const [reply, setReply] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!e) return <div>Select an email to view details</div>;

  const generateReply = async () => {
    try {
      setLoading(true);
      // backend route: either /api/emails/:id/suggest-reply or /api/emails/generate-reply
      // this example posts to /emails/generate-reply with email text
      const backendPath = "/emails/generate-reply"; // update if your backend uses /emails/:id/suggest-reply
      const res = await api.post(backendPath, { subject: e.subject, body: e.body || e.text });
      // backend may return { suggestion } or { reply } — handle both
      const suggestion = res.data.suggestion || res.data.reply || res.data;
      setReply(typeof suggestion === "string" ? suggestion : JSON.stringify(suggestion));
    } catch (err) {
      console.error("Generate reply error", err);
      setReply("Failed to generate reply. See console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 12 }}>
      <h2>{e.subject}</h2>
      <div style={{ color: "#555", marginBottom: 8 }}>
        <b>From:</b> {e.from} &nbsp; <b>Date:</b> {new Date(String(e.date)).toLocaleString()} &nbsp;
        <b>Category:</b> {e.aiCategory}
      </div>
      <div style={{ border: "1px solid #eee", padding: 12, whiteSpace: "pre-wrap" }}>{e.body}</div>

      <div style={{ marginTop: 12 }}>
        <button onClick={generateReply} disabled={loading}>
          {loading ? "Generating..." : "Generate AI Reply"}
        </button>
      </div>

      {reply && (
        <div style={{ marginTop: 12, background: "#fafafa", padding: 12, borderRadius: 6 }}>
          <h4>Suggested Reply</h4>
          <div style={{ whiteSpace: "pre-wrap" }}>{reply}</div>
        </div>
      )}
    </div>
  );
}
