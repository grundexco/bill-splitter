"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase, type SavedSplit } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { formatCents } from "../split";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export default function HistoryPage() {
  const router = useRouter();
  const { loading, session } = useSession();
  const userId = session?.user.id ?? null;

  const [splits, setSplits] = useState<SavedSplit[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Signed out: send them to log in, then bring them back here.
  useEffect(() => {
    if (supabase && !loading && !session) router.replace("/login?next=/history");
  }, [loading, session, router]);

  useEffect(() => {
    if (!supabase || !userId) return;
    let cancelled = false;
    // Row-level security already limits this to the signed-in user's rows;
    // the user_id filter just makes that explicit.
    supabase
      .from("splits")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) setError(error.message);
        else setSplits(data as SavedSplit[]);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function remove(id: string) {
    if (!supabase || !window.confirm("Delete this split from your history?")) return;
    setDeleting(id);
    const { error } = await supabase.from("splits").delete().eq("id", id);
    setDeleting(null);
    if (error) setError(error.message);
    else setSplits((prev) => prev?.filter((s) => s.id !== id) ?? null);
  }

  let body: React.ReactNode;
  if (!supabase) {
    body = <p className="notice">History isn&apos;t set up yet. Connect Supabase first (see README).</p>;
  } else if (error) {
    body = (
      <p className="form-error" role="alert">
        Couldn&apos;t load your history: {error}
      </p>
    );
  } else if (loading || !session || splits === null) {
    body = <p className="muted">Loading your history…</p>;
  } else if (splits.length === 0) {
    body = (
      <div className="card empty">
        <p>No saved splits yet.</p>
        <Link href="/" className="primary-button">
          Split a bill
        </Link>
      </div>
    );
  } else {
    body = (
      <ul className="history-list">
        {splits.map((s) => (
          <li key={s.id} className="card history-item">
            <div className="history-main">
              <p className="history-title">{s.note || "Untitled split"}</p>
              <p className="muted small">
                <time dateTime={s.created_at}>{dateFormat.format(new Date(s.created_at))}</time>
              </p>
              <p className="history-detail">
                {formatCents(s.bill_cents)} + {Number(s.tip_percent)}% tip = <strong>{formatCents(s.total_cents)}</strong>{" "}
                · {s.people} {s.people === 1 ? "person" : "people"}
              </p>
            </div>
            <div className="history-side">
              <p className="history-each">
                {formatCents(s.per_person_cents)}
                <span className="muted small"> each</span>
              </p>
              <button type="button" className="link-button" onClick={() => remove(s.id)} disabled={deleting === s.id}>
                {deleting === s.id ? "Deleting…" : "Delete"}
              </button>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <main className="page narrow">
      <header className="masthead">
        <h1>History</h1>
        <p>{splits && splits.length > 0 ? `${splits.length} saved ${splits.length === 1 ? "split" : "splits"}, newest first.` : "Splits you save appear here."}</p>
      </header>
      {body}
    </main>
  );
}
