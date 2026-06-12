"use client";

import { addPortfolioItem } from "@/lib/actions/profile";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { TagInput } from "@/components/ui/TagInput";
import { Textarea } from "@/components/ui/Textarea";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function PortfolioItemForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const result = await addPortfolioItem({ title, description, url, skills });
    setLoading(false);
    if (!result.success) {
      setError(result.error ?? "Failed to add item");
      return;
    }
    setTitle("");
    setDescription("");
    setUrl("");
    setSkills([]);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-surface p-4">
      <h3 className="text-sm font-semibold text-text">Add Portfolio Item</h3>
      <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
      <Textarea
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
      />
      <Input label="URL (optional)" value={url} onChange={(e) => setUrl(e.target.value)} />
      <TagInput label="Skills" value={skills} onChange={setSkills} />
      {error && <p className="text-sm text-danger">{error}</p>}
      <Button type="submit" loading={loading} size="sm">
        Add Item
      </Button>
    </form>
  );
}
