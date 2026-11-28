"use client";
import { useState } from "react";
import { Mail, Check } from "lucide-react";
import { getSupabase } from "@/lib/supabase";

// Newsletter subscribe block. Inserts into newsletter_subscribers; the
// unique email constraint (23505) becomes a friendly "already subscribed"
// state. Renders in the footer and at the end of articles.
export default function NewsletterForm({ compact = false }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | busy | done | already | error
  const supabase = getSupabase();

  async function handleSubmit(e) {
    e.preventDefault();
    if (!supabase || state === "busy") return;
    const value = email.trim();
    if (!value || !value.includes("@")) {
      setState("error");
      return;
    }
    setState("busy");
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: value });
    if (!error) {
      setState("done");
      setEmail("");
    } else if (error.code === "23505") {
      setState("already");
    } else {
      setState("error");
    }
  }

  if (state === "done" || state === "already") {
    return (
      <div className="flex items-center gap-3 rounded-[18px] border border-[#C8F0D8] bg-[#C8F0D8]/50 px-5 py-4" role="status">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111] text-white">
          <Check size={16} aria-hidden />
        </span>
        <p className="text-[14px] leading-snug text-[#141511]">
          <span className="font-extrabold">{state === "done" ? "You are on the list." : "Already subscribed."}</span>{" "}
          <span className="text-[#55584E]">
            {state === "done" ? "New posts will find their way to your inbox." : "That email is already getting the posts."}
          </span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? "" : "w-full"}>
      <label className="mb-2 flex items-center gap-2 text-[13px] font-extrabold uppercase tracking-wide text-[#111]">
        <Mail size={15} aria-hidden /> Get new posts by email
      </label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="you@example.com"
          className="w-full flex-1 rounded-full border border-[#E2DDCE] bg-white px-4.5 py-3 text-[14.5px] text-[#141511] shadow-[0_2px_8px_rgba(20,21,17,0.05)] outline-none transition placeholder:text-[#A9AB9C] focus:border-[#111]"
        />
        <button
          type="submit"
          disabled={state === "busy" || !supabase}
          className="shrink-0 rounded-full bg-[#111] px-5 py-3 text-[13.5px] font-bold text-white transition hover:bg-[#2a2a2a] disabled:opacity-60"
        >
          {state === "busy" ? "Joining..." : "Subscribe"}
        </button>
      </div>
      {state === "error" && (
        <p className="mt-2 text-[13px] font-semibold text-[#B3261E]" role="alert">
          That email did not go through. Check it and try once more.
        </p>
      )}
      {!supabase && <p className="mt-2 text-[12.5px] text-[#7A7D6F]">Subscriptions open soon.</p>}
    </form>
  );
}
