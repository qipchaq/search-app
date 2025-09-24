"use client";

import { useDebounce } from "@/hook";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

function SearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [abortController, setAbortController] =
    useState<AbortController | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  const fetchResults = useCallback(
    async (q: string) => {
      if (abortController) {
        abortController.abort();
      }
      const controller = new AbortController();
      setAbortController(controller);

      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        setResults(data.results);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          console.error(err);
        }
      } finally {
        setLoading(false);
      }
    },
    [abortController]
  );

  const debouncedFetchResults = useDebounce((query: string) => {
    const params = new URLSearchParams(window.location.search);
    setResults([]);
    if (!query.trim()) {
      params.delete("q");
    } else {
      params.set("q", query);
      fetchResults(query);
    }
    router.replace(`?${params.toString()}`);
  }, 500);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    debouncedFetchResults(value);
  };

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={searchQuery}
        onChange={handleSearch}
        placeholder="Search fruits..."
        className="w-full border border-gray-300 rounded-lg p-2"
      />
      {loading && <p className="text-sm text-gray-500">Loading...</p>}
      {results.length > 0 && (
        <ul className="space-y-2 shadow p-3 rounded-lg border border-gray-100">
          {results.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}
