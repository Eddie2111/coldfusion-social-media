"use client";

import { useState, type SubmitEvent } from "react";
import { createCommentSchema } from "./comment.validator";
import { createCommentAction } from "./comment.action";

interface CreateCommentProps {
  postId?: number;
  defaultCreatorId?: string;
}

export function CreateComment({
  postId,
  defaultCreatorId = "",
}: CreateCommentProps) {
  const [postIdInput, setPostIdInput] = useState(
    postId !== undefined ? String(postId) : ""
  );
  const [creatorId, setCreatorId] = useState(defaultCreatorId);
  const [content, setContent] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loggedPreview, setLoggedPreview] = useState<string | null>(null);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});
    setLoggedPreview(null);

    const parsed = createCommentSchema.safeParse({
      postId: postId !== undefined ? postId : postIdInput,
      creatorId,
      content,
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

    const payload = {
      postId: parsed.data.postId,
      creatorId: parsed.data.creatorId,
      content: parsed.data.content,
      upvotes: parsed.data.upvotes,
      downvotes: parsed.data.downvotes,
    };

    console.log("Comment payload:", payload);
    try {
      const response = await createCommentAction(payload);
      console.log(response);
      setLoggedPreview(`Logged comment for post #${payload.postId} to console.`);
    }
    catch(err: any) {
      console.log(err);
      setLoggedPreview(`failed, check console.`);
    }
    setContent("");
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-zinc-100 shadow-lg">
      <h3 className="mb-4 border-b border-zinc-800 pb-3 text-base font-semibold tracking-tight">
        Add a Comment
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="commentContent"
            className="mb-1.5 block text-sm font-medium text-zinc-300"
          >
            Comment
          </label>
          <textarea
            id="commentContent"
            name="content"
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your comment..."
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
          />
          {fieldErrors.content && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.content}</p>
          )}
        </div>

        {loggedPreview && (
          <div className="rounded-lg border border-emerald-800 bg-emerald-950/60 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
            {loggedPreview}
          </div>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-500"
        >
          Post Comment
        </button>
      </form>
    </div>
  );
}