"use client";

import { useEffect, useState } from "react";
import { blogApi, getActiveTenantId } from "@/lib/api/client";
import { useAuth } from "@/lib/hooks/useAuth";
import type { BlogDto } from "@/lib/types";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";

export default function BlogsPage() {
  const [blogs, setBlogs] = useState<BlogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { user } = useAuth();
  const activeTenantId = getActiveTenantId();
  const userRole = user?.isSuperAdmin
    ? "Owner"
    : user?.tenants.find((t) => t.tenantId.toLowerCase() === activeTenantId.toLowerCase())?.role;
  const canEdit = userRole !== "Viewer";

  const load = async () => {
    try {
      setLoading(true);
      setBlogs(await blogApi.getAll());
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load blogs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this blog post?")) return;
    try {
      await blogApi.remove(id);
      await load();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to delete blog");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-2xl font-bold text-brand-red">Blogs</h1>
        {canEdit && (
          <Link href="/blogs/new" className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus className="w-4 h-4" /> New Post
          </Link>
        )}
      </div>

      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      {blogs.length === 0 ? (
        <div className="card p-10 text-center text-gray-400 text-sm">
          No blog posts yet.{canEdit && ' Click "New Post" to get started.'}
        </div>
      ) : (
        <div className="space-y-4">
          {blogs.map((blog) => (
            <div key={blog.id} className="card p-5 flex gap-5 items-start">
              {blog.imageUrl && (
                <img
                  src={blog.imageUrl}
                  alt={blog.title}
                  className="w-24 h-24 object-cover rounded-lg flex-shrink-0 bg-gray-100"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="font-serif text-lg font-bold text-gray-900 leading-tight">{blog.title}</p>
                {blog.subtitle && (
                  <p className="text-sm text-gray-500 mt-0.5">{blog.subtitle}</p>
                )}
                <p className="text-xs text-gray-400 mt-1">
                  By {blog.author} &middot; {new Date(blog.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                </p>
                <p className="text-sm text-gray-600 mt-2 line-clamp-2">{blog.content}</p>
              </div>
              {canEdit && (
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Link
                    href={`/blogs/${blog.id}/edit`}
                    className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleDelete(blog.id)}
                    className="p-1.5 text-gray-400 hover:text-brand-red hover:bg-brand-red-light rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
