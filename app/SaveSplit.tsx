"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase, type SavedSplit } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";

type NewSplit = Pick<
  SavedSplit,
  "bill_cents" | "tip_percent" | "people" | "tip_cents" | "total_cents" | "per_person_cents"
>;

const NOTE_MAX = 80;

/** The Save button (and its note field) shown under the split on the home page. */
export default function SaveSplit({ split }: { split: NewSplit | null }) {
  const { loading, session } = useSession();
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Remember exactly which numbers were saved, so changing any input clears "Saved".
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const key = split ? JSON.stringify(split) : null;
  const justSaved = key !== null && key === savedKey;

  if (!supabase) {
    return <p className="save-hint">Saving is off until Supabase is connected (see README).</p>;
  }
  if (loading) return null;
  if (!session) {
    return (
      <p className="save-hint">
        <Link href="/login?next=/">Log in</Link> to save this split to your history.
      </p>
    );
  }

  async function save() {
    if (!split || !supabase) return;
    setSaving(true);
    setError(null);
    const trimmed = note.trim();
    // user_id is filled in by the database from the signed-in user (default auth.uid()).
    const { error } = await supabase.from("splits").insert({ ...split, note: trimmed || null });
    setSaving(false);
    if (error) {
      setError(error.message);
    } else {
      setSavedKey(key);
      setNote("");
    }
  }

  return (
    <div className="save">
      <label className="save-note">
        <span className="label">Note (optional)</span>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={NOTE_MAX}
          placeholder="e.g. Friday dinner"
          disabled={!split || saving}
        />
      </label>
      <button type="button" className="save-button" onClick={save} disabled={!split || saving || justSaved}>
        {saving ? "Saving…" : justSaved ? "Saved ✓" : "Save to history"}
      </button>
      {justSaved && (
        <p className="save-hint" role="status">
          Saved. <Link href="/history">View history</Link>
        </p>
      )}
      {!split && <p className="save-hint">Enter a bill amount to save it.</p>}
      {error && (
        <p className="save-error" role="alert">
          Couldn&apos;t save: {error}
        </p>
      )}
    </div>
  );
}
