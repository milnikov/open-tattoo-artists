"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { SOCIAL_POSTS_PAGE_SIZE, type SocialPost } from "@/lib/social";
import { socialShortLinkPath } from "@/lib/social-slug";

function statusClass(status: string): string {
  switch (status) {
    case "published":
      return "bg-emerald-50 text-emerald-900";
    case "generated":
      return "bg-slate-100 text-slate-800";
    case "failed":
      return "bg-red-50 text-red-900";
    case "publishing":
      return "bg-amber-50 text-amber-900";
    default:
      return "bg-muted text-muted-foreground";
  }
}

function formatWhen(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export function PostsPageClient({
  posts,
  totalCount,
  page,
  statusFilter,
}: {
  posts: SocialPost[];
  totalCount: number;
  page: number;
  statusFilter: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const pageCount = Math.max(1, Math.ceil(totalCount / SOCIAL_POSTS_PAGE_SIZE));

  function go(nextPage: number, status: string) {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (nextPage > 0) params.set("page", String(nextPage + 1));
    const qs = params.toString();
    router.push(`${pathname}${qs ? `?${qs}` : ""}`);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-semibold tracking-tight">Instagram posts</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Generated and published carousels from the social automation job.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          Status
          <select
            className="rounded border border-border bg-background px-2 py-1 text-xs"
            value={statusFilter}
            onChange={(e) => go(0, e.target.value)}
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="generated">Generated</option>
            <option value="failed">Failed</option>
            <option value="publishing">Publishing</option>
          </select>
        </label>
        <span className="text-muted-foreground">
          {totalCount} post{totalCount === 1 ? "" : "s"}
        </span>
      </div>

      <ul className="mt-8 space-y-10">
        {posts.map((post) => (
          <li
            key={post.id}
            className="rounded-lg border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span
                  className={`inline-block rounded px-2 py-0.5 text-xs font-medium ${statusClass(post.status)}`}
                >
                  {post.status}
                </span>
                {post.dry_run ? (
                  <span className="ml-2 text-xs text-muted-foreground">
                    dry run
                  </span>
                ) : null}
              </div>
              <div className="text-xs text-muted-foreground">
                Slot {post.slot_key} · created {formatWhen(post.created_at)}
                {post.published_at
                  ? ` · published ${formatWhen(post.published_at)}`
                  : null}
              </div>
            </div>

            <h2 className="mt-3 text-lg font-medium">
              {post.style} · {post.city}, {post.country}
            </h2>

            <div className="mt-2 flex flex-wrap gap-3 text-xs">
              <Link
                href={socialShortLinkPath(post.city, post.style)}
                className="text-primary underline-offset-2 hover:underline"
              >
                Directory link
              </Link>
              {post.instagram_permalink ? (
                <a
                  href={post.instagram_permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline-offset-2 hover:underline"
                >
                  Instagram
                </a>
              ) : null}
            </div>

            {post.error_message ? (
              <p className="mt-2 text-sm text-red-700">{post.error_message}</p>
            ) : null}

            {post.slide_urls?.length ? (
              <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                {post.slide_urls.map((url, i) => (
                  <a
                    key={url}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Slide ${i + 1}`}
                      width={120}
                      height={150}
                      className="h-[150px] w-[120px] rounded border border-border object-cover"
                    />
                  </a>
                ))}
              </div>
            ) : null}

            <pre className="mt-4 max-h-40 overflow-auto whitespace-pre-wrap rounded bg-muted/50 p-3 text-xs">
              {post.caption}
            </pre>

            <details className="mt-3 text-xs text-muted-foreground">
              <summary className="cursor-pointer">
                {post.featured_artists?.length ?? 0} featured artists
              </summary>
              <ul className="mt-2 list-inside list-disc">
                {(post.featured_artists ?? []).map((a) => (
                  <li key={a.id}>
                    {a.name} (@{a.instagramHandle})
                    {a.tagged ? " · tagged" : ""}
                    {a.mentionInCaption ? " · mention in caption" : ""}
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>

      {posts.length === 0 ? (
        <p className="mt-10 text-sm text-muted-foreground">
          No posts yet. Run the GitHub workflow or{" "}
          <code className="text-xs">packages/social</code> dry run.
        </p>
      ) : null}

      <div className="mt-8 flex items-center justify-between text-sm">
        <button
          type="button"
          className="rounded border border-border px-3 py-1 disabled:opacity-40"
          disabled={page <= 0}
          onClick={() => go(page - 1, statusFilter)}
        >
          Previous
        </button>
        <span className="text-muted-foreground">
          Page {page + 1} of {pageCount}
        </span>
        <button
          type="button"
          className="rounded border border-border px-3 py-1 disabled:opacity-40"
          disabled={page + 1 >= pageCount}
          onClick={() => go(page + 1, statusFilter)}
        >
          Next
        </button>
      </div>
    </main>
  );
}