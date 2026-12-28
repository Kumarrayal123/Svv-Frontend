import React, { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ContentProvider } from "@/lib/content-context";
import { LandingPage } from "@/pages/LandingPage";
import { AdminPage } from "@/pages/AdminPage";
import { BlogsPage } from "@/pages/BlogsPage";
import { BlogDetailPage } from "@/pages/BlogDetailPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const renderPage = () => {
    if (currentPath === "/admin") return <AdminPage />;
    if (currentPath === "/blogs" || currentPath === "/blogs/") {
      return <BlogsPage />;
    }
    if (currentPath.startsWith("/blogs/")) {
      const slugOrId = decodeURIComponent(currentPath.slice("/blogs/".length).replace(/\/+$/, ""));
      if (slugOrId) {
        return <BlogDetailPage slugOrId={slugOrId} />;
      }
      return <BlogsPage />;
    }
    return <LandingPage />;
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ContentProvider>{renderPage()}</ContentProvider>
    </QueryClientProvider>
  );
}
