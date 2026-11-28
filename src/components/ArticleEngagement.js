"use client";
import { useEffect, useRef, useState } from "react";
import { Eye, Heart } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { getVoterHash } from "@/lib/voter";

// View counter + like button for an article. Views are bumped through the
// increment_post_views RPC at most once per browser session per post.
// When the post has no Supabase id (markdown fallback), the bar renders
// quietly with the counts it was given and no actions.
export default function ArticleEngagement({ slug, postId, initialViews = 0, lang = "en" }) {
  const [views, setViews] = useState(initialViews);
  const [likeCount, setLikeCount] = useState(null);
  const [liked, setLiked] = useState(false);
  const [likeBusy, setLikeBusy] = useState(false);
  const ran = useRef(false);

  const supabase = getSupabase();
  const live = Boolean(supabase && postId);
  const isMy = lang === "my";

  useEffect(() => {
    if (!live || ran.current) return;
    ran.current = true;
    (async () => {
      try {
        const guardKey = `hein-blog-viewed:${slug}`;
        if (!window.sessionStorage.getItem(guardKey)) {
          const { error } = await supabase.rpc("increment_post_views", { p_slug: slug });
          if (!error) window.sessionStorage.setItem(guardKey, "1");
        }
        const { data } = await supabase.from("posts").select("view_count").eq("slug", slug).maybeSingle();
        if (data) setViews(data.view_count ?? 0);
      } catch {
        /* keep the server-rendered count */
      }
      try {
        const voterHash = await getVoterHash();
        const { count } = await supabase
          .from("post_likes")
          .select("id", { count: "exact", head: true })
          .eq("post_id", postId);
        setLikeCount(count ?? 0);
        const { data: mine } = await supabase
          .from("post_likes")
          .select("id")
          .eq("post_id", postId)
          .eq("voter_hash", voterHash)
          .maybeSingle();
        if (mine) setLiked(true);
      } catch {
        setLikeCount(0);
      }
    })();
  }, [live, postId, slug, supabase]);

  async function handleLike() {
    if (!live || liked || likeBusy) return;
    setLikeBusy(true);
    try {
      const voterHash = await getVoterHash();
      const { error } = await supabase.from("post_likes").insert({ post_id: postId, voter_hash: voterHash });
      if (error) {
        // 23505 = already liked (unique post_id + voter_hash); settle into
        // the liked state instead of showing an error.
        if (error.code === "23505") {
          setLiked(true);
        }
      } else {
        setLiked(true);
        setLikeCount((c) => (c ?? 0) + 1);
      }
    } catch {
      /* leave the button as it was */
    } finally {
      setLikeBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2DDCE] bg-white px-3.5 py-2 text-[13px] font-bold text-[#55584E]">
        <Eye size={15} aria-hidden />
        <span className="tabular">{views}</span>
        <span lang={isMy ? "my" : undefined}>{isMy ? "ဖတ်ရှုမှု" : views === 1 ? "view" : "views"}</span>
      </span>
      <button
        type="button"
        onClick={handleLike}
        disabled={!live || liked || likeBusy}
        aria-pressed={liked}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-bold transition ${
          liked
            ? "bg-[#F5B8D0] text-[#111] shadow-[0_6px_16px_rgba(20,21,17,0.12)]"
            : "border border-[#E2DDCE] bg-white text-[#55584E] hover:border-[#111] hover:text-[#111]"
        } disabled:cursor-default disabled:opacity-70`}
      >
        <Heart size={15} aria-hidden fill={liked ? "#111" : "none"} />
        <span lang={isMy ? "my" : undefined}>{isMy ? "ကြိုက်တယ်" : "Like"}</span>
        {likeCount !== null && <span className="tabular">{likeCount}</span>}
      </button>
      {!live && (
        <span className="text-[12px] font-medium text-[#7A7D6F]">Likes open when this post is live in the database.</span>
      )}
    </div>
  );
}
