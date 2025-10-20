
import type { ChangeEvent } from "react";

type SearchBarProps = {
  query: string;
  setQuery: (v: string) => void;
  onSearch: () => void;
};

export default function SearchBar({ query, setQuery, onSearch }: SearchBarProps) {
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <input
        value={query}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
        placeholder="Search subject or body..."
        style={{ flex: 1, padding: 8 }}
      />
      <button onClick={onSearch}>Search</button>
    </div>
  );
}

