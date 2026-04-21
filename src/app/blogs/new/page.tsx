"use client";

import { useRouter } from "next/navigation";
import { blogApi } from "@/lib/api/client";
import { BlogForm } from "@/components/blogs/BlogForm";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { CreateBlogRequest } from "@/lib/types";

export default function NewBlogPage() {
  const router = useRouter();

  const handleSave = async (data: CreateBlogRequest) => {
    await blogApi.create(data);
    router.push("/blogs");
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/blogs" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3">
          <ChevronLeft className="w-4 h-4" /> Back to Blogs
        </Link>
        <h1 className="font-serif text-2xl font-bold text-brand-red">New Blog Post</h1>
      </div>
      <BlogForm onSave={handleSave} submitLabel="Publish Post" />
    </div>
  );
}
