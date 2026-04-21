"use client";

import { useState } from "react";
import { Save, RefreshCw } from "lucide-react";
import type { CreateBlogRequest } from "@/lib/types";

interface BlogFormProps {
  initial?: CreateBlogRequest;
  onSave: (data: CreateBlogRequest) => Promise<void>;
  submitLabel?: string;
}

export function BlogForm({ initial, onSave, submitLabel = "Publish Post" }: BlogFormProps) {
  const [form, setForm] = useState<CreateBlogRequest>({
    title: initial?.title ?? "",
    subtitle: initial?.subtitle ?? "",
    author: initial?.author ?? "",
    content: initial?.content ?? "",
    imageUrl: initial?.imageUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (key: keyof CreateBlogRequest, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, imageUrl: form.imageUrl || undefined });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="text-sm text-brand-red bg-brand-red-light px-3 py-2 rounded-lg">{error}</p>
      )}

      <div className="card p-6 space-y-5">
        <div>
          <label className="label">Title <span className="text-brand-red">*</span></label>
          <input
            className="input"
            required
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Your blog post title"
          />
        </div>

        <div>
          <label className="label">Subtitle</label>
          <input
            className="input"
            value={form.subtitle}
            onChange={(e) => set("subtitle", e.target.value)}
            placeholder="A short description or tagline"
          />
        </div>

        <div>
          <label className="label">Author <span className="text-brand-red">*</span></label>
          <input
            className="input"
            required
            value={form.author}
            onChange={(e) => set("author", e.target.value)}
            placeholder="Author name"
          />
        </div>

        <div>
          <label className="label">Main Image URL</label>
          <input
            className="input"
            type="url"
            value={form.imageUrl}
            onChange={(e) => set("imageUrl", e.target.value)}
            placeholder="https://example.com/image.jpg"
          />
          {form.imageUrl && (
            <img
              src={form.imageUrl}
              alt="Preview"
              className="mt-3 w-full max-h-56 object-cover rounded-lg bg-gray-100"
              onError={(e) => (e.currentTarget.style.display = "none")}
              onLoad={(e) => (e.currentTarget.style.display = "block")}
            />
          )}
        </div>
      </div>

      <div className="card p-6">
        <label className="label mb-2 block">Content <span className="text-brand-red">*</span></label>
        <textarea
          className="input resize-none"
          required
          rows={16}
          value={form.content}
          onChange={(e) => set("content", e.target.value)}
          placeholder="Write your blog post here…"
        />
      </div>

      <div className="flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
