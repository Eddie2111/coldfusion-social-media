import { auth, signIn, signOut } from "@/auth"

export default async function Page() {
  const session = await auth()

  if (!session?.user) {
    return (
      <form
        action={async () => {
          "use server"
          await signIn("github")
        }}
      >
        <button type="submit" className="rounded bg-black px-4 py-2 text-white">
          Sign in with GitHub
        </button>
      </form>
    )
  }

  return (
    <div>
      <p>Signed in as {session.user.email}</p>
      <form
        action={async () => {
          "use server"
          await signOut()
        }}
      >
        <button type="submit" className="rounded border px-4 py-2">
          Sign out
        </button>
      </form>
    </div>
  )
}