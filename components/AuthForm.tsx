"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export default function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isSignup = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch(`/api/auth/${mode === "signup" ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isSignup ? { name: form.get("name") } : {}),
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Could not complete your request.");
        return;
      }
      router.push("/problems");
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border bg-white p-7 shadow-sm">
        <p className="text-sm font-medium text-blue-700">Codeforce account</p>
        <h1 className="mt-2 text-3xl font-bold">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 text-sm text-gray-600">{isSignup ? "Join Codeforce to practice and compete." : "Sign in to continue practicing and competing."}</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isSignup && (
            <label className="block text-sm font-medium">
              Name
              <input name="name" required minLength={2} maxLength={60} autoComplete="name" className="mt-1.5 w-full rounded-md border px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
            </label>
          )}
          <label className="block text-sm font-medium">
            Email
            <input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-1.5 w-full rounded-md border px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input name="password" type="password" required minLength={isSignup ? 8 : undefined} maxLength={100} autoComplete={isSignup ? "new-password" : "current-password"} className="mt-1.5 w-full rounded-md border px-3 py-2.5 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
            {isSignup && <span className="mt-1 block text-xs font-normal text-gray-500">Use at least 8 characters.</span>}
          </label>
          {error && <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-md bg-blue-700 px-4 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
            {loading ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
          </button>
        </form>

        {!isSignup && (
          <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4 text-sm">
            <p className="font-semibold text-blue-950">Demo account</p>
            <p className="mt-2 text-gray-700">Email: <code className="font-medium">demo@codearena.dev</code></p>
            <p className="mt-1 text-gray-700">Password: <code className="font-medium">CodeArenaDemo123!</code></p>
          </div>
        )}

        <p className="mt-5 text-center text-sm text-gray-600">
          {isSignup ? "Already have an account? " : "New to Codeforce? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-blue-700 hover:underline">{isSignup ? "Sign in" : "Create an account"}</Link>
        </p>
      </div>
      <Link href="/" className="mt-5 block text-center text-sm text-gray-500 hover:underline">Back to Codeforce</Link>
    </div>
  );
}
