"use client";

import { useState } from "react";
import { createPostSchema } from "./post.validator";
import { createPostAction_v2, createPostAction } from "./post.action";
import { testAction } from "./test.action";

type PostPayload = {
  creatorId: string;
  content: string | null;
  imageUrl: string | null;
  upvotes: number;
  downvotes: number;
};

export function CreatePost({ defaultCreatorId = "" }: { defaultCreatorId?: string }) {
  const creatorId = "1201145";
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});
    setStatusMessage(null);
    console.log("button hit");

    const parsed = createPostSchema.safeParse({
      creatorId,
      content,
      imageUrl,
      upvotes: 0,
      downvotes: 0,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await createPostAction_v2({
        creatorId: parsed.data.creatorId,
        content: parsed.data.content ? parsed.data.content : null,
        imageUrl: parsed.data.imageUrl ? parsed.data.imageUrl : null,
        upvotes: parsed.data.upvotes,
        downvotes: parsed.data.downvotes,
      });

      // test action
      const fire = await testAction();
      console.log(fire);
      // test action

      if (!res.ok) {
        console.log(res)
        console.log("Post creation failed:", res.error);
        setStatusMessage({ type: "error", text: "check logs" });
        return;
      }

      console.log("Post created in DB:", res.post);
      setStatusMessage({
        type: "success",
        text: `Post #${res.post?.id} saved to database.`,
      });
      setContent("");
      setImageUrl("");
    } catch (err) {
      console.error("Unexpected action error:", err);
      setStatusMessage({
        type: "error",
        text: "Unexpected error calling server action",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-lg">
      <div className="mb-5 flex items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <h2 className="text-lg font-semibold tracking-tight">Create Post</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="content"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Text Content
          </label>
          <textarea
            id="content"
            name="content"
            rows={4}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What is on your mind? (Optional if image URL is provided)"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
          />
          {fieldErrors.content && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.content}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="imageUrl"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Image URL
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg (Optional if text is provided)"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
          />
          {fieldErrors.imageUrl && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.imageUrl}</p>
          )}
        </div>

        {statusMessage && (
          <div
            className={`rounded-lg border px-3.5 py-2.5 text-xs font-medium ${
              statusMessage.type === "success"
                ? "border-emerald-800 bg-emerald-950/60 text-emerald-300"
                : "border-rose-800 bg-rose-950/60 text-rose-300"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Publish Post"}
        </button>
      </form>
    </div>
  );
}

