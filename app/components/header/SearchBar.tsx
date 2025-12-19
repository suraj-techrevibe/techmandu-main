
import React, { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { FetcherWithComponents, Form, useFetcher } from '@remix-run/react';
import { useTranslation } from 'react-i18next';
import { action } from '~/routes/api.search';

export function SearchBar({
  setIsSearching,
  setIsInputEmpty,
  fetcher // Receive fetcher as a prop
}: {
  setIsSearching?: React.Dispatch<React.SetStateAction<boolean>>,
  setIsInputEmpty?: React.Dispatch<React.SetStateAction<boolean>>,
  fetcher?: FetcherWithComponents<typeof action> // Add fetcher prop
}) {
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

  const changeHandler = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.currentTarget.value;
    setIsInputEmpty && setIsInputEmpty(value.trim().length === 0);

    // Prefer using the containing form if available to build FormData
    if (e.currentTarget.form) {
      const formData = new FormData(e.currentTarget.form);
      fetcher.submit(formData, { method: 'post', action: '/api/search' });
    } else {
      // fallback: submit plain object
      fetcher.submit({ q: value }, { method: 'post', action: '/api/search' });
    }
  }


  return (
    <Form method="get" className='relative' action="/search" onSubmit={handleSubmit} key={initialQuery}>
      <input
        type="search"
        name="q"
        onFocus={() => setIsSearching && setIsSearching(true)}
        // small delay on blur so clicks on dropdown can register
        onBlur={() => setTimeout(() => setIsSearching && setIsSearching(false), 150)}
        defaultValue={initialQuery}
        onChange={changeHandler}
        autoComplete='off'
        placeholder={t('common.search')}
        list="recent-searches"
        className="border-none outline-none focus-visible:ring-0 shadow-none block w-full sm:text-sm border-gray-300 rounded-md [&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none"
      />
    </Form>
  );
}