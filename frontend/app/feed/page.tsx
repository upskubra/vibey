"use client";

import { useEffect, useState } from "react";

type FriendItem = {
  friend_id: number;
  user_id: number;
  name: string;
  mood_name?: string | null;
  aura_color?: string | null;
};

export default function FeedPage() {
  const [items, setItems] = useState<FriendItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userId] = useState(1);

  useEffect(() => {
    const load = async () => {
      try {
        const apiBase =
          process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
        const res = await fetch(`${apiBase}/api/friends?user_id=${userId}`);
        if (!res.ok) {
          const text = await res.text();
          throw new Error(text || "Failed to load feed");
        }
        const data = await res.json();
        setItems(data.items ?? []);
      } catch (e: any) {
        setError(e?.message ?? "Beklenmeyen bir hata oluştu");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, [userId]);

  return (
    <main className="min-h-screen bg-[#030712] text-zinc-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-300">
              VIBEY / GLOBAL FEED
            </p>
            <h1 className="mt-2 text-3xl font-semibold">
              Friends&apos; <span className="text-indigo-400">Auras</span>{" "}
              around you
            </h1>
          </div>
          <a
            href="/"
            className="text-xs rounded-full border border-white/15 px-3 py-1 text-zinc-200 hover:border-pink-400 hover:text-pink-200"
          >
            Back to Aura Picker
          </a>
        </header>

        <section className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-4 sm:px-6 sm:py-6 shadow-[0_0_40px_rgba(15,23,42,0.8)]">
          {loading && (
            <p className="text-sm text-zinc-300">Loading auras...</p>
          )}
          {error && !loading && (
            <p className="text-sm text-red-300">{error}</p>
          )}
          {!loading && !error && items.length === 0 && (
            <p className="text-sm text-zinc-400">
              Henüz arkadaşın yok ya da kimse vibe paylaşmadı.
            </p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const color = item.aura_color || "#6366f1";
              const mood = item.mood_name || "No vibe yet";
              return (
                <article
                  key={item.friend_id}
                  className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-xl px-4 py-4 shadow-[0_0_30px_rgba(15,23,42,0.7)]"
                >
                  <div
                    className="pointer-events-none absolute -inset-10 opacity-40"
                    style={{
                      background: `radial-gradient(circle at 0 0, ${color}, transparent 60%)`,
                    }}
                  />
                  <div className="relative flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="text-[11px] text-zinc-300">
                          friend #{item.user_id}
                        </p>
                      </div>
                      <span
                        className="h-8 w-8 rounded-full border border-white/40 shadow-[0_0_20px_rgba(236,72,153,0.8)]"
                        style={{
                          background: `radial-gradient(circle at 30% 0, ${color}, transparent 60%)`,
                        }}
                      />
                    </div>
                    <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2">
                      <p className="text-xs text-zinc-300">Current Vibe</p>
                      <p className="text-sm font-medium text-zinc-50">
                        {mood}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-400">
                        Hex: <span className="font-mono">{color}</span>
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

