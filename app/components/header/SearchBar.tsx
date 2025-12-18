
import React, { useEffect, useState } from 'react';
import { Form } from '@remix-run/react';
import { useTranslation } from 'react-i18next';

export function SearchBar({ setIsSearching }: { setIsSearching?: React.Dispatch<React.SetStateAction<boolean>> }) {
  const { t } = useTranslation();

  let initialQuery = '';
  if (typeof window === 'undefined') {
    // running in a server environment
  } else {
    // running in a browser environment
    initialQuery = new URL(window.location.href).searchParams.get('q') ?? '';
  }

  const STORAGE_KEY = 'tm_recent_searches';
  const [recent, setRecent] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const form = new FormData(e.currentTarget);
    const q = (form.get('q') as string | null)?.trim() ?? '';
    if (!q || typeof window === 'undefined') return;
    try {
      const existing: string[] = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      const updated = [q, ...existing.filter((s) => s !== q)].slice(0, 5);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setRecent(updated);
    } catch {
      // ignore storage errors
    }
    // allow normal form submit to proceed
  };

  return (
    <Form method="get" className='relative' action="/search" onSubmit={handleSubmit} key={initialQuery}>
      <input
        type="search"
        name="q"
        onFocus={() => setIsSearching && setIsSearching(true)}
        // small delay on blur so clicks on dropdown can register
        onBlur={() => setTimeout(() => setIsSearching && setIsSearching(false), 150)}
        defaultValue={initialQuery}
        autoComplete='off'
        placeholder={t('common.search')}
        list="recent-searches"
        className="border-none outline-none focus-visible:ring-0 shadow-none block w-full sm:text-sm border-gray-300 rounded-md [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
      />
    </Form>
  );
}