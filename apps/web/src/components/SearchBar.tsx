// The search box in every header. For now it opens the search page with the words typed; the search work adds
// suggestions while the reader types.
import { useState, type FormEvent } from 'react';
import { navigate } from '../lib/nav';
import { Icon } from './Icon';

export function SearchBar({ initial = '', autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initial);
  const go = (e: FormEvent) => { e.preventDefault(); const text = q.trim(); if (text) navigate(`/search?q=${encodeURIComponent(text)}`); };
  return (
    <form className="search-bar" role="search" onSubmit={go}>
      <Icon name="search" size={20} />
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a concept or a diagram" aria-label="Search a concept or a diagram" autoFocus={autoFocus} enterKeyHint="search" />
    </form>
  );
}
