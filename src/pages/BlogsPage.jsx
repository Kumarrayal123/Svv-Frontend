import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/components/Link";
import { Navbar } from "@/components/clinic/Navbar";
import { Blogs } from "@/components/clinic/Blogs";
import { Footer } from "@/components/clinic/Footer";

export function BlogsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <div className="border-b border-border/60 bg-background">
          <div className="section-shell flex items-center justify-between py-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground transition-colors hover:text-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Home
            </Link>
            <span className="text-xs font-semibold text-muted-foreground">
              S.V.V. Clinic • Health Blogs
            </span>
          </div>
        </div>
        <Blogs />
      </main>
      <Footer />
    </div>
  );
}
