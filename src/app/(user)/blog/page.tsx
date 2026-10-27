"use client";

import BlogItem, { BlogItemProps } from "@/components/common/Blog/BlogItem";
import ScrollProgress from "@/components/common/ScrollProgress/ScrollProgress";
import useBlogList from "@/hook/useBlogList";
import { Suspense, useMemo } from "react";
import { parseISO, format } from "date-fns";
import { useRouter, useSearchParams } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Maple3D from "@/components/common/Loading/Maple3D";

const POSTS_PER_PAGE = 5;

// Numbered pager items: page numbers with "…" where ranges are skipped,
// e.g. 1 … 4 5 6 … 12. Shows every page when there are 7 or fewer.
function getPagerItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const keep = new Set([1, total, current - 1, current, current + 1]);
  const pages = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const items: (number | "…")[] = [];
  let prev = 0;
  for (const p of pages) {
    if (prev && p - prev > 1) items.push("…");
    items.push(p);
    prev = p;
  }
  return items;
}

function BlogContent() {
  const { data: blogList = [], isLoading } = useBlogList();
  const searchParams = useSearchParams();
  const router = useRouter();

  const totalPages = Math.max(1, Math.ceil(blogList.length / POSTS_PER_PAGE));
  const requestedPage = parseInt(searchParams.get("page") || "1", 10);
  const currentPage = Number.isNaN(requestedPage)
    ? 1
    : Math.min(Math.max(requestedPage, 1), totalPages);

  const { blogsByYear, sortedYears } = useMemo(() => {
    // Paginate the newest-first list, then group this page's posts by year
    const pageBlogs = blogList.slice(
      (currentPage - 1) * POSTS_PER_PAGE,
      currentPage * POSTS_PER_PAGE
    );
    const blogsByYear = pageBlogs.reduce((acc: Record<string, BlogItemProps[]>, blog: BlogItemProps) => {
      const date = parseISO(blog.createdAt);
      const year = date.getFullYear();
      if (!acc[year]) {
        acc[year] = [];
      }
      acc[year].push({ ...blog, createdAt: format(date, "yyyy-MM-dd") });
      return acc;
    }, {} as Record<string, BlogItemProps[]>);

    const sortedYears = Object.keys(blogsByYear).sort((a, b) => Number(b) - Number(a));

    return { blogsByYear, sortedYears };
  }, [blogList, currentPage]);

  const handleCardClick = (id: string) => {
    router.push(`/blog/${id}`);
  };

  const goToPage = (page: number) => {
    router.push(page <= 1 ? "/blog" : `/blog?page=${page}`);
  };

  useGSAP(() => {
    if (sortedYears.length === 0) return;

    gsap.to(".slide", {
      opacity: 1,
      stagger: 0.2,
      delay: 0.3
    });
  }, [sortedYears]);

  if (isLoading) {
    return <Maple3D />;
  }

  return (
    <>
      <ScrollProgress />
      <div className="px-20 pt-30">
        <div className="max-w-5xl flex flex-col items-center mx-auto">
          {sortedYears.map((year) => (
            <div key={year} className="mb-12 w-full">
              <h2 className="text-3xl font-bold mb-6 border-b-2 border-primary/40 slide opacity-0">{year}</h2>
              {blogsByYear[year].map((blog: BlogItemProps) => (
                <span key={blog.id} className="slide opacity-0">
                  <BlogItem blog={blog} onClick={() => handleCardClick(blog.id)} />
                </span>
              ))}
            </div>
          ))}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pb-12">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-primary/80 disabled:opacity-40 disabled:cursor-default"
              >
                Previous
              </button>
              {getPagerItems(currentPage, totalPages).map((item, i) =>
                item === "…" ? (
                  <span key={`ellipsis-${i}`} className="px-1 text-primary/80">…</span>
                ) : item === currentPage ? (
                  <span key={item} className="px-3 py-1 bg-primary text-background">{item}</span>
                ) : (
                  <button
                    key={item}
                    onClick={() => goToPage(item)}
                    className="px-3 py-1 text-primary/80"
                  >
                    {item}
                  </button>
                )
              )}
              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-primary/80 disabled:opacity-40 disabled:cursor-default"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default function Blog() {
  // useSearchParams needs a Suspense boundary for prerendering
  return (
    <Suspense fallback={<Maple3D />}>
      <BlogContent />
    </Suspense>
  );
}
