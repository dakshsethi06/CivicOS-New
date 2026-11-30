"use client";
import "./page.css";
import React, { useState } from "react";
import Link from "next/link";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Card, ErrorNote, Field } from "@/components/ui";
import { supabase } from "@/lib/supabase/client";
import { emailProblem, passwordProblem } from "@/lib/validation";
import { PasswordField } from "@/components/password-field";
import { publicApi } from "@/lib/api";

export default function JoinPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlError = searchParams.get("error");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(urlError || null);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.target);
    const fullName = String(form.get("full_name") || "").trim();
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");

    if (!fullName || !email) {
      setError("All fields are required.");
      setSubmitting(false);
      return;
    }
    const problem = emailProblem(email) ?? passwordProblem(password);
    if (problem) {
      setError(problem);
      setSubmitting(false);
      return;
    }

    // The API creates the account inside the chosen municipality; then sign in here.
    try {
      await publicApi("POST", "/v1/accounts/join", { full_name: fullName, email, password });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      navigate(`/login?error=${encodeURIComponent("Account created. Please sign in.")}`);
      return;
    }
    navigate("/complaints");
  }

  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-8 shadow-2xl backdrop-blur-2xl text-[#F0ECDD]">
      <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">Resident sign-up</h1>
      <p className="mt-1 text-sm text-[#8BA3C5]">
        Create one account to report civic problems to any municipality on CivicOS and follow their progress.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <ErrorNote message={error || undefined} />

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#8BA3C5] mb-2">
            Your name
          </label>
          <input
            name="full_name"
            autoComplete="name"
            required
            placeholder="Aarav Sharma"
            className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[#F0ECDD] placeholder:text-white/30 backdrop-blur-md transition-all focus:border-[#8BA3C5] focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#8BA3C5]/30"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#8BA3C5] mb-2">
            Email
          </label>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="aarav@gmail.com"
            className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[#F0ECDD] placeholder:text-white/30 backdrop-blur-md transition-all focus:border-[#8BA3C5] focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#8BA3C5]/30"
          />
          <span className="mt-1.5 block text-xs text-[#8BA3C5]/70">
            Gmail, Outlook, Hotmail, Live, Yahoo or iCloud (or an official .gov.in address).
          </span>
        </div>

        <PasswordField />

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 inline-flex items-center justify-center rounded-xl bg-[#8BA3C5] px-4 py-3 text-sm font-semibold text-[#02122F] shadow-lg shadow-[#8BA3C5]/20 hover:bg-white transition-all duration-200 hover:scale-[1.01] disabled:opacity-50"
        >
          {submitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-[#8BA3C5]">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-white hover:text-[#8BA3C5] transition-colors underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </div>
  );
}
