
type EmailSource = {
  id?: string;
  subject?: string;
  body?: string;
  text?: string;
  from?: string;
  date?: string | number;
  aiCategory?: string;
};

type EmailHit = { _id: string; _source: EmailSource } | EmailSource;

function isHit(x: unknown): x is { _id: string; _source: EmailSource } {
  return !!x && typeof x === "object" && "_source" in (x as Record<string, unknown>);
}

export default function EmailList({ emails, onSelect }: { emails: EmailHit[]; onSelect: (e: EmailHit) => void }) {
  if (!emails || emails.length === 0) return <div>No emails</div>;
  return (
    <div style={{ maxHeight: "70vh", overflowY: "auto", border: "1px solid #eee", padding: 8 }}>
      {emails.map((item) => {
        const e = isHit(item) ? { id: item._id, ...item._source } : item;
        return (
          <div
            key={e.id || (isHit(item) ? item._id : Math.random())}
            onClick={() => onSelect(item)}
            style={{ padding: 8, borderBottom: "1px solid #f0f0f0", cursor: "pointer" }}
          >
            <div style={{ fontWeight: 600 }}>{e.subject}</div>
            <div style={{ fontSize: 12, color: "#666" }}>{e.from || "unknown"}</div>
            <div style={{ marginTop: 6 }}>
              <span style={{ fontSize: 11, padding: "2px 6px", background: "#eef", borderRadius: 4 }}>
                {e.aiCategory || "Uncategorized"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}


