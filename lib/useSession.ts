"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type SessionState = { loading: boolean; session: Session | null };

/** The signed-in user's session, kept up to date as they log in or out (in any tab). */
export function useSession(): SessionState {
  const [state, setState] = useState<SessionState>({ loading: Boolean(supabase), session: null });

  useEffect(() => {
    if (!supabase) return;
    // Fires once right away with the stored session (INITIAL_SESSION), then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ loading: false, session });
    });
    return () => data.subscription.unsubscribe();
  }, []);

  return state;
}
