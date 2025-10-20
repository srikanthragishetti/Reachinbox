
import { useEffect, useState } from "react";
import api from "../api";
import SearchBar from "../components/SearchBar";
import EmailList from "../components/EmailList";
import EmailDetail from "../components/EmailDetail";

type EmailSource = {
  id?: string;
  subject?: string;
  body?: string;
  text?: string;
  from?: string;
  date?: string | number;
  aiCategory?: string;
  accountId?: string;
  folder?: string;
  to?: string[];
};

type EmailHit = { _id: string; _source: EmailSource } | EmailSource;

//type Account = string | { user?: string; accountId?: string };

/** safe extractor for account display string */
function accountToString(a: unknown): string {
  if (typeof a === "string") return a;
  if (a && typeof a === "object") {
    const obj = a as Record<string, unknown>;
    if (typeof obj.user === "string") return obj.user;
    if (typeof obj.accountId === "string") return obj.accountId;
    // fallback: try to stringify reasonably
    try {
      return JSON.stringify(obj);
    } catch {
      return String(obj);
    }
  }
  return String(a);
}

export default function Dashboard() {
  const [accounts, setAccounts] = useState<string[]>([]);
  const [emails, setEmails] = useState<EmailHit[]>([]);
  const [selected, setSelected] = useState<EmailHit | null>(null);
  const [query, setQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState("");
  const [folderFilter, setFolderFilter] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/accounts");
        const raw = res.data as unknown[] | undefined;
        const accs = (raw || []).map((a) => accountToString(a));
        setAccounts(accs);
        if (accs.length) setAccountFilter(accs[0]);
      } catch (err) {
        console.warn("Failed to load accounts", err);
      }
    })();
  }, []);

  const search = async () => {
    try {
      const res = await api.get("/emails/search", {
        params: { q: query, account: accountFilter, folder: folderFilter },
      });
      const data = res.data as unknown;

      // normalize known response shapes into EmailHit[]
      if (data && typeof data === "object") {
        const d = data as Record<string, unknown>;
        // ES response: { hits: { hits: [...] } }
        if ("hits" in d && d.hits && typeof d.hits === "object") {
          const hitsOuter = d.hits as Record<string, unknown>;
          if ("hits" in hitsOuter && Array.isArray(hitsOuter.hits)) {
            setEmails(hitsOuter.hits as EmailHit[]);
            return;
          }
          // sometimes backend returns hits array directly
          if (Array.isArray(d.hits)) {
            setEmails(d.hits as EmailHit[]);
            return;
          }
        }
      }

      if (Array.isArray(data)) {
        setEmails(data as EmailHit[]);
      } else if (data) {
        setEmails([data as EmailHit]);
      } else {
        setEmails([]);
      }
    } catch (err) {
      console.error("Search failed", err);
      setEmails([]);
    }
  };

  // index a sample email (for quick testing) — calls backend /api/test/index
  const indexSample = async () => {
    const sample: EmailSource = {
      id: `test-${Date.now()}`,
      accountId: accountFilter || "test@example.com",
      folder: folderFilter || "INBOX",
      subject: "Interview Shortlist - Interested",
      body: "Hi, your resume has been shortlisted. When will be a good time for you to attend the technical interview?",
      from: "recruiter@example.com",
      to: ["you@example.com"],
      date: new Date().toISOString(),
    };
    await api.post("/test/index", sample);
    // refresh search
    await search();
  };

  return (
    <div style={{ display: "flex", gap: 16 }}>
      <div style={{ width: 360 }}>
        <div style={{ marginBottom: 12 }}>
          <SearchBar query={query} setQuery={setQuery} onSearch={search} />
        </div>

        <div style={{ marginBottom: 10 }}>
          <label>Account:</label>
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            style={{ width: "100%" }}
          >
            <option value="">-- all --</option>
            {accounts.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>Folder:</label>
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value)}
            style={{ width: "100%" }}
          >
            <option value="">INBOX</option>
            <option value="INBOX">INBOX</option>
            <option value="Sent">Sent</option>
            <option value="Archive">Archive</option>
          </select>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
          <button onClick={search} style={{ flex: 1 }}>
            Search
          </button>
          <button onClick={indexSample} style={{ flex: 1 }}>
            Index Sample
          </button>
        </div>

        <EmailList emails={emails} onSelect={setSelected} />
      </div>

      <div style={{ flex: 1 }}>
        <EmailDetail email={selected} />
      </div>
    </div>
  );
}
