// src/lib/voter.js
//
// A stable per-browser voter id for post likes. The raw id never leaves
// the browser: only its SHA-256 hash is stored in post_likes.voter_hash.

const KEY = "hein-blog-voter-id";

export function getVoterId() {
  let id = null;
  try {
    id = window.localStorage.getItem(KEY);
    if (!id) {
      id = window.crypto.randomUUID();
      window.localStorage.setItem(KEY, id);
    }
  } catch {
    id = "ephemeral-voter";
  }
  return id;
}

export async function getVoterHash() {
  const id = getVoterId();
  const data = new TextEncoder().encode(`hein-blog:${id}`);
  const digest = await window.crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
