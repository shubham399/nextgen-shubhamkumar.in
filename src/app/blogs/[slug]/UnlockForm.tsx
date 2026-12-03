"use client";

import { useEffect, useState } from "react";

export default function UnlockForm({
  slug,
  publicTime,
  action,
}: {
  slug: string;
  publicTime: number;
  action: (formData: FormData) => void | Promise<void>;
}) {
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const read = `/blogs/${encodeURIComponent(slug)}/read`;
    const password = params.get("password");
    if (password) {
      // Share link: the dynamic page checks the password.
      location.replace(`${read}?password=${encodeURIComponent(password)}`);
    } else if (params.get("pw") === "wrong") {
      // Stop here, or a stale cookie would redirect back and forth.
      setWrong(true);
    } else if (Date.now() >= publicTime || document.cookie.split("; ").includes("blog_pw_ok=1")) {
      // Post went public since this page was cached, or this reader already unlocked it.
      location.replace(read);
    }
  }, [slug, publicTime]);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="blog-password" className="sr-only">Password</label>
      <input
        id="blog-password"
        name="password"
        type="password"
        required
        autoFocus
        placeholder="Password"
        aria-invalid={wrong || undefined}
        aria-describedby={wrong ? "blog-password-error" : undefined}
        className="form-control"
      />
      {wrong && (
        <p id="blog-password-error" role="alert" className="font-body text-sm text-error">
          Wrong password. Try again.
        </p>
      )}
      <button type="submit" className="btn-primary">Unlock</button>
    </form>
  );
}
