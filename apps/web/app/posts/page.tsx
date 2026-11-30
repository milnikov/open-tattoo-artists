import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import {
  SOCIAL_POSTS_PAGE_SIZE,
  type SocialPost,
  type SocialPostStatus,
} from "@/lib/social";
import { PostsPageClient } from "@/components/PostsPageClient";

export const revalidate = 0;

export const metadata: Metadata = {
  title: "Instagram posts",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<{ status?: string; page?: string }>;

export default async function PostsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !isAdminEmail(user.email)) {
    redirect("/profile");
  }

  const params = await searchParams;
  const statusParam = params.status?.trim() || "all";
  const page = Math.max(
    0,
    parseInt(params.page ?? "1", 10) - 1
  );

  let query = supabase
    .from("social_posts")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(page * SOCIAL_POSTS_PAGE_SIZE, (page + 1) * SOCIAL_POSTS_PAGE_SIZE - 1);

  if (
    statusParam !== "all" &&
    ["generated", "publishing", "published", "failed"].includes(statusParam)
  ) {
    query = query.eq("status", statusParam as SocialPostStatus);
  }

  const { data, error, count } = await query;

  if (error) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-xl font-semibold">Instagram posts</h1>
        <p className="mt-4 text-sm text-red-600">
          Could not load posts. Apply the Supabase migration{" "}
          <code className="text-xs">20261129_social_posts.sql</code> if this
          table is missing.
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{error.message}</p>
      </main>
    );
  }

  const posts = (data ?? []) as SocialPost[];
  const total = count ?? 0;

  return (
    <PostsPageClient
      posts={posts}
      totalCount={total}
      page={page}
      statusFilter={statusParam}
    />
  );
}