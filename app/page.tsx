"use client";

import React, { useState, useRef } from "react";
import { id } from "@instantdb/react";
import db from "@/lib/db";

type PoemWithAuthor = {
  id: string;
  title: string;
  body: string;
  createdAt: number;
  author?: { email?: string } | null;
};

function Login() {
  const [sentEmail, setSentEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="w-full max-w-sm">
        {!sentEmail ? (
          <EmailStep
            onSendEmail={setSentEmail}
            onError={setError}
            error={error}
          />
        ) : (
          <CodeStep
            sentEmail={sentEmail}
            onBack={() => {
              setSentEmail("");
              setError(null);
            }}
            onError={setError}
            error={error}
          />
        )}
      </div>
    </div>
  );
}

function EmailStep({
  onSendEmail,
  onError,
  error,
}: {
  onSendEmail: (email: string) => void;
  onError: (msg: string | null) => void;
  error: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onError(null);
    const inputEl = inputRef.current!;
    const email = inputEl.value.trim();
    onSendEmail(email);
    db.auth.sendMagicCode({ email }).catch((err) => {
      onError(err?.body?.message ?? "Failed to send code");
      onSendEmail("");
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-xl font-semibold">Log in or sign up</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Enter your email and we&apos;ll send you a verification code. We&apos;ll
        create an account if you don&apos;t have one.
      </p>
      {error && (
        <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="email"
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:focus:border-zinc-500"
        placeholder="you@example.com"
        required
        autoFocus
      />
      <button
        type="submit"
        className="w-full rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Send code
      </button>
    </form>
  );
}

function CodeStep({
  sentEmail,
  onBack,
  onError,
  error,
}: {
  sentEmail: string;
  onBack: () => void;
  onError: (msg: string | null) => void;
  error: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onError(null);
    const inputEl = inputRef.current!;
    const code = inputEl.value.trim();
    db.auth.signInWithMagicCode({ email: sentEmail, code }).catch((err) => {
      onError(err?.body?.message ?? "Invalid or expired code");
      inputEl.value = "";
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h2 className="text-xl font-semibold">Enter your code</h2>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        We sent an email to <strong className="text-zinc-900 dark:text-zinc-100">{sentEmail}</strong>. Paste the code
        from the email.
      </p>
      {error && (
        <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
          {error}
        </p>
      )}
      <input
        ref={inputRef}
        type="text"
        className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:focus:border-zinc-500"
        placeholder="123456"
        required
        autoFocus
      />
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Back
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Verify code
        </button>
      </div>
    </form>
  );
}

function PoemForm() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const user = db.useUser();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const t = title.trim();
    const b = body.trim();
    if (!t || !b) return;
    db.transact(
      db.tx.poems[id()]
        .update({
          title: t,
          body: b,
          createdAt: Date.now(),
        })
        .link({ author: user.id })
    );
    setTitle("");
    setBody("");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-8 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
    >
      <h3 className="mb-4 text-lg font-semibold">Post a poem</h3>
      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Title"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800"
          required
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Your poem..."
          rows={6}
          className="w-full resize-y rounded-lg border border-zinc-300 px-3 py-2 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:bg-zinc-800"
          required
        />
      </div>
      <button
        type="submit"
        className="mt-3 w-full rounded-lg bg-zinc-900 px-3 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        Share poem
      </button>
    </form>
  );
}

function PoemList() {
  const { isLoading, error, data } = db.useQuery({
    poems: { author: {} },
  } as any) as unknown as { isLoading: boolean; error: Error | null; data: { poems: PoemWithAuthor[] } | null };

  if (isLoading) {
    return (
      <p className="py-8 text-center text-zinc-500 dark:text-zinc-400">
        Loading poems...
      </p>
    );
  }
  if (error) {
    return (
      <p className="py-8 text-center text-red-600 dark:text-red-400">
        Error: {error.message}
      </p>
    );
  }

  const poems = (data?.poems ?? []).sort(
    (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)
  );

  if (poems.length === 0) {
    return (
      <p className="py-8 text-center text-zinc-500 dark:text-zinc-400">
        No poems yet. Be the first to share one!
      </p>
    );
  }

  return (
    <ul className="space-y-6">
      {poems.map((poem) => (
        <li
          key={poem.id}
          className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
        >
          <h4 className="text-lg font-semibold">{poem.title}</h4>
          <p className="mt-2 whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
            {poem.body}
          </p>
          <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
            {poem.author?.email ?? "Anonymous"} ·{" "}
            {new Date(poem.createdAt).toLocaleDateString()}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <>
      <header className="mb-8 flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Poetry Share</h1>
        <db.SignedIn>
          <button
            type="button"
            onClick={() => db.auth.signOut()}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Sign out
          </button>
        </db.SignedIn>
      </header>
      <db.SignedIn>
        <PoemForm />
      </db.SignedIn>
      <db.SignedOut>
        <p className="mb-6 text-zinc-600 dark:text-zinc-400">
          Sign in to post poems. Everyone can read.
        </p>
        <Login />
      </db.SignedOut>
      <section className="mt-10">
        <h2 className="mb-4 text-lg font-semibold">All poems</h2>
        <PoemList />
      </section>
    </>
  );
}
