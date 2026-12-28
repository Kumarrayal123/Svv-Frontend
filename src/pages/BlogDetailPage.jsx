import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, User } from "lucide-react";
import { Link } from "@/components/Link";
import { Navbar } from "@/components/clinic/Navbar";
import { Footer } from "@/components/clinic/Footer";
import { fetchBlogByIdOrSlugApi } from "@/lib/api";

function formatBlogDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function BlogDetailPage({ slugOrId }) {
  const [blog, setBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetchBlogByIdOrSlugApi(slugOrId)
      .then((res) => {
        if (!cancelled) {
          if (res?.success && res.data) {
            setBlog(res.data);
          } else {
            setError("Blog article not found.");
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Could not load this blog article.");
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slugOrId]);

  useEffect(() => {
    if (blog?.title) {
      document.title = `${blog.title} | S.V.V. Clinic`;
    }
    return () => {
      document.title = "S.V.V. Clinic — The Right Choices | Madhapur, Hyderabad";
    };
  }, [blog?.title]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1 bg-muted/20">
        <div className="border-b border-border/60 bg-background">
          <div className="section-shell flex items-center justify-between py-4">
            <Link
              to="/blogs"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to All Blogs
            </Link>
            <span className="text-xs font-semibold text-muted-foreground">
              S.V.V. Clinic • Health Blogs
            </span>
          </div>
        </div>

        <div className="section-shell py-8 sm:py-12">
          {isLoading ? (
            <div className="mx-auto max-w-3xl animate-pulse overflow-hidden rounded-3xl border border-border bg-card">
              <div className="h-64 w-full bg-muted sm:h-80" />
              <div className="space-y-4 p-6 sm:p-10">
                <div className="h-4 w-32 rounded bg-muted" />
                <div className="h-8 w-4/5 rounded bg-muted" />
                <div className="h-4 w-48 rounded bg-muted" />
                <div className="space-y-2 pt-4">
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-3/4 rounded bg-muted" />
                </div>
              </div>
            </div>
          ) : error || !blog ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-border bg-card p-10 text-center shadow-xs">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
                <BookOpen className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-4 text-xl font-extrabold text-foreground">
                Article not found
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                {error || "The blog article you're looking for may have been removed or unpublished."}
              </p>
              <div className="mt-6">
                <Link to="/blogs" className="btn-primary inline-flex py-2.5 text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Browse All Health Blogs
                </Link>
              </div>
            </div>
          ) : (
            <article className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
              {blog.image && (
                <div className="h-64 w-full overflow-hidden bg-muted sm:h-88">
                  <img
                    src={blog.image}
                    alt={blog.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-10">
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-muted-foreground">
                  <span className="rounded-full bg-accent px-3.5 py-1 font-bold text-primary">
                    {blog.category || "Health Tips"}
                  </span>
                  {blog.createdAt && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {formatBlogDate(blog.createdAt)}
                    </span>
                  )}
                  {blog.readTime && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
                      {blog.readTime}
                    </span>
                  )}
                </div>

                <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-foreground sm:text-4xl sm:leading-tight">
                  {blog.title}
                </h1>

                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-foreground/80 sm:text-sm">
                  <User className="h-4 w-4 text-primary" aria-hidden="true" />
                  By {blog.author || "S.V.V. Clinic Medical Team"}
                </p>

                {blog.excerpt && (
                  <p className="mt-6 rounded-2xl border-l-4 border-primary bg-muted/40 px-4 py-3 text-sm font-medium leading-relaxed text-foreground/85 sm:text-base">
                    {blog.excerpt}
                  </p>
                )}

                <div className="mt-6 whitespace-pre-line text-sm leading-relaxed text-foreground/90 sm:text-base sm:leading-7">
                  {blog.content}
                </div>

                {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                  <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-5">
                    {blog.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
                  <Link
                    to="/blogs"
                    className="btn-secondary inline-flex py-2.5 text-xs"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    All Health Blogs
                  </Link>
                  <a href="/#appointment" className="btn-primary inline-flex py-2.5 text-xs">
                    Book a Consultation
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
