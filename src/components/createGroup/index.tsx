"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { createGroupAction } from "./creategroup.action";


const createGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters"),
  slug: z
    .string()
    .trim()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  description: z.string().trim().optional(),
  imageUrl: z
    .string()
    .trim()
    .url("Enter a valid URL")
    .optional()
    .or(z.literal("")),
  privacy: z.enum(["public", "private"]),
});

type CreateGroupFormValues = z.infer<typeof createGroupSchema>;

export default function CreateGroupModalButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateGroupFormValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      imageUrl: "",
      privacy: "public",
    },
  });

  function openModal() {
    setServerError(null);
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
    setServerError(null);
    reset();
  }

  function onSubmit(values: CreateGroupFormValues) {
    setServerError(null);
    
    startTransition(async () => {
      
      const result = await createGroupAction({
        name: values.name,
        slug: values.slug,
        description: values.description || null,
        imageUrl: values.imageUrl || null,
        privacy: values.privacy,
      });

      if (!result.ok) {
        setServerError(result.error ?? "Failed to create group.");
        return;
      }

      closeModal();
    });
  }

  const busy = isSubmitting || isPending;

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-500"
      >
        Create Group
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-group-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 text-zinc-100 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-800 pb-3">
              <h2
                id="create-group-modal-title"
                className="text-base font-semibold tracking-tight"
              >
                Create Group
              </h2>
              <button
                type="button"
                onClick={closeModal}
                disabled={busy}
                className="rounded px-2 py-1 text-xs text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-200 disabled:opacity-50"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="groupName"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Name
                </label>
                <input
                  id="groupName"
                  type="text"
                  {...register("name")}
                  placeholder="Auckland Builders"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="groupSlug"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Slug
                </label>
                <input
                  id="groupSlug"
                  type="text"
                  {...register("slug")}
                  placeholder="auckland-builders"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
                />
                {errors.slug && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="groupPrivacy"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Privacy
                </label>
                <select
                  id="groupPrivacy"
                  {...register("privacy")}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 focus:border-fuchsia-500 focus:outline-none"
                >
                  <option value="public">Public</option>
                  <option value="private">Private</option>
                </select>
                {errors.privacy && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.privacy.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="groupDescription"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Description
                </label>
                <textarea
                  id="groupDescription"
                  rows={3}
                  {...register("description")}
                  placeholder="What is this group about?"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
                />
                {errors.description && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="groupImageUrl"
                  className="mb-1.5 block text-sm font-medium text-zinc-300"
                >
                  Image URL
                </label>
                <input
                  id="groupImageUrl"
                  type="url"
                  {...register("imageUrl")}
                  placeholder="https://example.com/group.png"
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
                />
                {errors.imageUrl && (
                  <p className="mt-1 text-xs text-rose-400">
                    {errors.imageUrl.message}
                  </p>
                )}
              </div>

              {serverError && (
                <div className="rounded-lg border border-rose-800 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-300">
                  {serverError}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={busy}
                  className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {busy ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
