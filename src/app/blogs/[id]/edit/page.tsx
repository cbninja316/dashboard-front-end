"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { blogApi } from "@/lib/api/client";
import { BlogForm } from "@/components/blogs/BlogForm";
import type { BlogDto, CreateBlogRequest } from "@/lib/types";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [blog, setBlog] = useState<BlogDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    blogApi.getOne(id)
      .then(setBlog)
      .catch(() => setError("Failed to load blog post"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async (data: CreateBlogRequest) => {
    await blogApi.update(id, data);
    router.push("/blogs");
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-6 h-6 border-2 border-brand-red border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !blog) return (
    <div className="card p-6 text-center text-brand-red">
      <p>{error || "Blog post not found."}</p>
      <Link href="/blogs" className="btn-secondary mt-3 inline-block">Back to Blogs</Link>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/blogs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Blogs
        </Link>
        <h1 className="font-serif text-2xl font-bold text-brand-red">Edit Blog Post</h1>
      </div>
      <BlogForm
        initial={{
          title: blog.title,
          subtitle: blog.subtitle,
          author: blog.author,
          content: blog.content,
          imageUrl: blog.imageUrl ?? "",
        }}
        onSave={handleSave}
        submitLabel="Save Changes"
      />
    </div>
  );
}
