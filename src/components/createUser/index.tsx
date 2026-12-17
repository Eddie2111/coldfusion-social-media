"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { startTransition, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { RegisterActionState, registerAndSignIn } from "./createUser.action";


const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

export default function SignupPage() {
  const [serverState, setServerState] = useState<RegisterActionState | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(data: CreateUserFormValues) {
    setServerState(null);
    const formData = new FormData();
    formData.set("name", data.name);
    formData.set("email", data.email);
    formData.set("password", data.password);

    startTransition(async () => {
      const result = await registerAndSignIn(null, formData);
      if (result?.fieldErrors) {
        if (result.fieldErrors.name?.[0]) {
          setError("name", { message: result.fieldErrors.name[0] });
        }
        if (result.fieldErrors.email?.[0]) {
          setError("email", { message: result.fieldErrors.email[0] });
        }
        if (result.fieldErrors.password?.[0]) {
          setError("password", { message: result.fieldErrors.password[0] });
        }
      }
      if (result?.error) {
        setServerState(result);
      }
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-8 text-zinc-100">
      <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 shadow-lg">
        <h1 className="mb-5 border-b border-zinc-800 pb-3 text-lg font-semibold tracking-tight">
          Create Account
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="signupName"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Name
            </label>
            <input
              id="signupName"
              type="text"
              {...register("name")}
              placeholder="Jane Doe"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signupEmail"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Email
            </label>
            <input
              id="signupEmail"
              type="email"
              {...register("email")}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signupPassword"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Password
            </label>
            <input
              id="signupPassword"
              type="password"
              {...register("password")}
              placeholder="••••••••"
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:border-fuchsia-500 focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-rose-400">
                {errors.password.message}
              </p>
            )}
          </div>

          {serverState?.error && (
            <div className="rounded-lg border border-rose-800 bg-rose-950/60 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              {serverState.error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-fuchsia-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create User"}
          </button>
        </form>
      </div>
    </main>
  );
}