"use client";
import { useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { formatDate } from "./PostCard";

// Approved comments for a post, plus a submission form. New comments are
// inserted with status "pending" (enforced by RLS too) and only appear
// publicly after approval in /admin.
export default function Comments({ postId, lang = "en" }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const supabase = getSupabase();
  const live = Boolean(supabase && postId);
  const isMy = lang === "my";

  useEffect(() => {
    if (!live) {
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("comments")
        .select("id, author_name, body, created_at")
        .eq("post_id", postId)
        .eq("status", "approved")
        .order("created_at", { ascending: false });
      setComments(data || []);
      setLoading(false);
    })();
  }, [live, postId, supabase]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!live || busy) return;
    const author = name.trim();
    const text = body.trim();
    if (!author || !text) {
      setError(isMy ? "နာမည်နဲ့ comment နှစ်ခုလုံး ဖြည့်ပါ။" : "Please add your name and a comment.");
      return;
    }
    setBusy(true);
    setError("");
    const { error: insertError } = await supabase
      .from("comments")
      .insert({ post_id: postId, author_name: author, body: text, status: "pending" });
    setBusy(false);
    if (insertError) {
      setError(isMy ? "ပို့လို့ မရခဲ့ဘူး။ ခဏနေ ပြန်ကြိုးစားကြည့်ပါ။" : "That did not go through. Please try again in a moment.");
      return;
    }
    setBody("");
    setSubmitted(true);
  }

  return (
    <section aria-label="Comments" className="mt-14 border-t-2 border-dashed border-[#D5CFBB] pt-8">
      <h2 className="flex items-center gap-2 text-[22px] font-extrabold tracking-[-0.01em] text-[#111]">
        <MessageCircle size={20} aria-hidden />
        <span lang={isMy ? "my" : undefined}>{isMy ? "မှတ်ချက်များ" : "Comments"}</span>
        {comments.length > 0 && <span className="tabular text-[15px] font-bold text-[#7A7D6F]">{comments.length}</span>}
      </h2>

      {!live ? (
        <p className="mt-4 rounded-[18px] border border-[#E2DDCE] bg-white/70 px-5 py-4 text-[14px] leading-relaxed text-[#55584E]">
          Comments open here once this post is live in the database.
        </p>
      ) : (
        <>
          {loading ? (
            <p className="mt-4 text-[14px] text-[#7A7D6F]">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p lang={isMy ? "my" : undefined} className="mt-4 text-[14.5px] text-[#55584E]">
              {isMy ? "ပထမဆုံး မှတ်ချက် ရေးသူ ဖြစ်လိုက်ပါ။" : "Be the first to leave a comment."}
            </p>
          ) : (
            <ul className="mt-5 space-y-4">
              {comments.map((c) => (
                <li key={c.id} className="rounded-[18px] border border-[#E2DDCE] bg-white px-5 py-4 shadow-[0_6px_18px_rgba(20,21,17,0.05)]">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-[14.5px] font-extrabold text-[#111]">{c.author_name}</span>
                    <span className="font-mono text-[11.5px] uppercase tracking-wide text-[#7A7D6F]">
                      {formatDate(String(c.created_at).slice(0, 10))}
                    </span>
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap text-[14.5px] leading-relaxed text-[#3f4438]">{c.body}</p>
                </li>
              ))}
            </ul>
          )}

          {submitted ? (
            <div className="mt-6 rounded-[18px] border border-[#BFE3F5] bg-[#BFE3F5]/40 px-5 py-4" role="status">
              <p lang={isMy ? "my" : undefined} className="text-[14.5px] font-bold text-[#111]">
                {isMy ? "ကျေးဇူးတင်ပါတယ်။" : "Thanks, your comment is waiting for approval."}
              </p>
              <p lang={isMy ? "my" : undefined} className="mt-1 text-[13.5px] leading-relaxed text-[#55584E]">
                {isMy
                  ? "Hein စစ်ပြီးတာနဲ့ ဒီနေရာမှာ ပေါ်လာမယ်။"
                  : "It will appear here once Hein has had a look at it."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 rounded-[20px] border border-[#E2DDCE] bg-white p-5 shadow-[0_8px_22px_rgba(20,21,17,0.05)]">
              <label className="block">
                <span className="mb-1.5 block text-[12.5px] font-bold uppercase tracking-wide text-[#55584E]">
                  {isMy ? "နာမည်" : "Your name"}
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  className="w-full rounded-[12px] border border-[#E2DDCE] bg-[#FAF8F2] px-3.5 py-2.5 text-[14.5px] text-[#141511] outline-none transition placeholder:text-[#A9AB9C] focus:border-[#111]"
                  placeholder={isMy ? "နာမည် ရေးပါ" : "e.g. A reader from Yangon"}
                />
              </label>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[12.5px] font-bold uppercase tracking-wide text-[#55584E]">
                  {isMy ? "မှတ်ချက်" : "Comment"}
                </span>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  maxLength={2000}
                  rows={4}
                  className="w-full resize-y rounded-[12px] border border-[#E2DDCE] bg-[#FAF8F2] px-3.5 py-2.5 text-[14.5px] leading-relaxed text-[#141511] outline-none transition placeholder:text-[#A9AB9C] focus:border-[#111]"
                  placeholder={isMy ? "တစ်ခုခု ပြောခဲ့ပါ..." : "Say something kind..."}
                />
              </label>
              {error && (
                <p className="mt-3 text-[13.5px] font-semibold text-[#B3261E]" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#111] px-5 py-2.5 text-[13.5px] font-bold text-white transition hover:bg-[#2a2a2a] disabled:opacity-60"
              >
                <Send size={14} aria-hidden />
                {busy ? "Sending..." : isMy ? "ပို့မယ်" : "Post comment"}
              </button>
              <p lang={isMy ? "my" : undefined} className="mt-3 text-[12.5px] text-[#7A7D6F]">
                {isMy ? "မှတ်ချက်တွေကို စစ်ပြီးမှ ပြတယ်။" : "Comments are checked before they appear, to keep this place friendly."}
              </p>
            </form>
          )}
        </>
      )}
    </section>
  );
}
