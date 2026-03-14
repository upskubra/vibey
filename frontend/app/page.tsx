/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

const PRESETS = [
  { id: "main-character", label: "Main Character", color: "#ec4899" },
  { id: "locked-in", label: "Locked In", color: "#6366f1" },
  { id: "zero-battery", label: "Zero Battery", color: "#0f172a" },
  { id: "chaos-mode", label: "Chaos Mode", color: "#f97316" },
  { id: "cozy", label: "Cozy", color: "#22c55e" },
];

export default function Home() {
  const [selectedPreset, setSelectedPreset] = useState<string | null>(
    PRESETS[0]?.id ?? null
  );
  const [customMood, setCustomMood] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [userId, setUserId] = useState("1");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const activePreset = PRESETS.find((p) => p.id === selectedPreset);

  const auraText = isCustom && customMood.trim() !== "" ? customMood : activePreset?.label ?? "";
  const auraColor =
    activePreset?.color ?? "#6366f1";

  const handleSubmit = async () => {
    setLoading(true);
    setMessage(null);
    setError(null);

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

      const res = await fetch(`${apiBase}/api/vibe`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mood_name: auraText,
          aura_color: auraColor,
          is_custom: isCustom,
          user_id: Number(userId) || 1,
        }),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to update aura");
      }

      const data = await res.json();
      setMessage(data.message ?? "Aura Updated!");
    } catch (e: any) {
      setError(e?.message ?? "Beklenmeyen bir hata oluştu");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-4xl rounded-3xl bg-white/10 border border-white/10 shadow-2xl shadow-indigo-500/20 backdrop-blur-md px-6 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row gap-10">
        <section className="flex-1 flex flex-col gap-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-indigo-300 mb-2">
              VIBEY / AURA GLOW
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold text-zinc-50">
              Pick your <span className="text-indigo-400">Aura</span>,{" "}
              <span className="text-pink-400">glow</span> your mood.
            </h1>
            <p className="mt-3 text-sm text-zinc-300">
              5 hazır moddan birini seç veya tamamen sana ait bir{" "}
              <span className="text-pink-300 font-medium">Custom Mood</span>{" "}
              tanımla. Chrome extension ve dashboard her yerde seninle
              senkron.
            </p>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <p className="text-xs font-medium text-zinc-300 mb-2">
                Hazır Mood Şablonları
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {PRESETS.map((preset) => {
                  const isActive = !isCustom && selectedPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setIsCustom(false);
                        setSelectedPreset(preset.id);
                      }}
                      className={`group relative overflow-hidden rounded-2xl border px-3 py-2 text-left transition-all ${
                        isActive
                          ? "border-indigo-400 bg-indigo-500/20 shadow-[0_0_25px_rgba(129,140,248,0.7)]"
                          : "border-white/10 bg-white/5 hover:border-indigo-400/60 hover:bg-indigo-500/10"
                      }`}
                    >
                      <div
                        className="absolute inset-0 opacity-40"
                        style={{
                          background: `radial-gradient(circle at 0 0, ${preset.color}, transparent 60%)`,
                        }}
                      />
                      <div className="relative flex items-center gap-2">
                        <span
                          className="h-6 w-6 rounded-full border border-white/40"
                          style={{ backgroundColor: preset.color }}
                        />
                        <span className="text-sm font-medium text-zinc-50">
                          {preset.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border border-white/10 rounded-2xl bg-white/5 px-4 py-3 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-zinc-200">
                    Custom Mood
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Max 20 karakter. Kendi başrol cümleni yaz.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCustom((v) => !v)}
                  className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium transition-colors ${
                    isCustom
                      ? "border-pink-400 bg-pink-500/20 text-pink-100"
                      : "border-white/15 bg-black/20 text-zinc-200 hover:border-pink-300/70 hover:text-pink-100"
                  }`}
                >
                  {isCustom ? "Custom Mood Aktif" : "Custom Mood Kullan"}
                </button>
              </div>
              <input
                type="text"
                maxLength={20}
                value={customMood}
                onChange={(e) => setCustomMood(e.target.value)}
                placeholder="ör. Soft Chaos, Cosmic Chill..."
                className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-pink-400 focus:ring-1 focus:ring-pink-400"
              />
              <p className="text-[11px] text-zinc-400">
                Karakter sayısı: {customMood.length}/20
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="text-xs font-medium text-zinc-200 mb-1">
                  User ID (mock)
                </p>
                <input
                  type="number"
                  min={1}
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-50 outline-none placeholder:text-zinc-500 focus:border-indigo-400 focus:ring-1 focus:ring-indigo-400"
                />
              </div>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="mt-5 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_25px_rgba(236,72,153,0.7)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating..." : "Update Aura"}
              </button>
            </div>

            {(message || error) && (
              <div
                className={`mt-2 rounded-xl border px-3 py-2 text-xs ${
                  error
                    ? "border-red-400/70 bg-red-500/20 text-red-100"
                    : "border-emerald-400/70 bg-emerald-500/20 text-emerald-100"
                }`}
              >
                {error ?? message}
              </div>
            )}
          </div>
        </section>

        <section className="w-full md:w-64 flex flex-col items-center justify-between gap-6">
          <div className="relative w-full aspect-[3/4] rounded-[32px] border border-white/15 bg-gradient-to-b from-indigo-500/40 via-purple-500/20 to-pink-500/40 shadow-[0_0_60px_rgba(129,140,248,0.6)] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-white/5 mix-blend-screen" />
            <div className="absolute inset-4 rounded-[28px] bg-black/40 backdrop-blur-2xl border border-white/15 flex flex-col items-center justify-center text-center px-4">
              <p className="text-[11px] uppercase tracking-[0.25em] text-zinc-400 mb-2">
                Current Aura
              </p>
              <div
                className="h-28 w-28 rounded-full border border-white/30 shadow-[0_0_80px_rgba(236,72,153,0.9)] mb-4"
                style={{
                  background: `radial-gradient(circle at 30% 0, ${auraColor}, transparent 55%)`,
                }}
              />
              <p className="text-lg font-semibold text-zinc-50">
                {auraText || "Select your vibe"}
              </p>
              <p className="mt-1 text-[11px] text-zinc-400">
                Hex: <span className="font-mono">{auraColor}</span>
              </p>
            </div>
          </div>

          <div className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-[11px] text-zinc-300">
            <p className="font-semibold text-zinc-100 mb-1">
              Chrome Extension Sync
            </p>
            <p>
              Popup içindeki <span className="text-pink-300">Quick Sync</span>{" "}
              butonu, burada seçtiğin aura ile aynı endpoint&apos;i tetikleyerek
              mood&apos;unu tarayıcıdan günceller.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
