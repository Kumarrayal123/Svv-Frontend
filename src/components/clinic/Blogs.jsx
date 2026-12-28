import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Calendar, Clock, User } from "lucide-react";
import { Link } from "@/components/Link";
import { fetchBlogsApi, DEFAULT_CLIENT_ID } from "@/lib/api";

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

export function Blogs() {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchBlogsApi({ clientId: DEFAULT_CLIENT_ID })
      .then((res) => {
        if (!cancelled && res?.success && Array.isArray(res.data)) {
          setBlogs(res.data);
        }
      })
      .catch(() => {
        if (!cancelled) setBlogs([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const categories = [
    "all",
    ...Array.from(new Set(blogs.map((b) => b.category).filter(Boolean))),
  ];

  const visibleBlogs =
    activeCategory === "all"
      ? blogs
      : blogs.filter((b) => b.category === activeCategory);

  return (
    <section id="blogs" className="scroll-mt-20 bg-muted/30 py-8 sm:py-10 lg:py-12">
      <div className="section-shell">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="section-eyebrow">Health Blogs</p>
            <h2 className="section-title mt-2 sm:mt-3">
              Trusted Health Articles &amp; <span className="text-primary">Wellness Tips</span>
            </h2>
            <p className="mt-2 text-sm sm:text-base leading-relaxed text-muted-foreground">
              Practical medical insights, preventive care guides, and everyday wellness advice from our doctors.
            </p>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all ${
                    activeCategory === cat
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {cat === "all" ? "All" : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-3xl border border-border bg-card"
              >
                <div className="h-44 w-full bg-muted" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-5 w-4/5 rounded bg-muted" />
                  <div className="h-4 w-full rounded bg-muted" />
                  <div className="h-4 w-2/3 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleBlogs.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-border bg-card/70 p-10 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </span>
            <h3 className="mt-3 text-base font-extrabold text-foreground">
              New health articles coming soon
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
              Articles published from the Admin Panel will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visibleBlogs.map((blog) => {
              const blogHref = `/blogs/${blog.slug || blog._id}`;
              return (
                <article
                  key={blog._id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg"
                >
                  <Link
                    to={blogHref}
                    className="relative block h-48 w-full overflow-hidden bg-accent"
                  >
                    {blog.image ? (
                      <img
                        src={blog.image}
                        alt={blog.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#074A74]/10 via-accent to-[#1AAF99]/15">
                        <BookOpen className="h-10 w-10 text-primary/60" aria-hidden="true" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#074A74] shadow-xs backdrop-blur-xs">
                      {blog.category || "Health Tips"}
                    </span>
                  </Link>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-muted-foreground">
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

                    <h3 className="mt-2.5 text-lg font-extrabold leading-snug text-foreground transition-colors group-hover:text-primary">
                      <Link to={blogHref} className="hover:underline">
                        {blog.title}
                      </Link>
                    </h3>

                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {blog.excerpt || blog.content}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/80">
                        <User className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        <span className="truncate max-w-[140px]">
                          {blog.author || "S.V.V. Clinic"}
                        </span>
                      </span>
                      <Link
                        to={blogHref}
                        className="inline-flex items-center gap-1 text-xs font-bold text-primary transition-transform hover:translate-x-0.5"
                      >
                        Read Article
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
