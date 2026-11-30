"use client";
import "./page.css";
import React, { useState } from "react";
import Link from "next/link";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button, Card, ErrorNote, Field } from "@/components/ui";
import { supabase } from "@/lib/supabase/client";

export default function LoginPage() {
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
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");

    if (!email || !password) {
      setError("Enter your email and password.");
      setSubmitting(false);
      return;
    }

    const { data: signedIn, error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      setError(signInError.message);
      setSubmitting(false);
      return;
    }

    const role = signedIn?.user?.app_metadata?.role;
    navigate(role === "field_worker" ? "/employee" : role === "dept_officer" ? "/work?who=me" : role === "citizen" ? "/complaints" : "/dashboard");
  }

  return (
    <div className="rounded-3xl border border-white/15 bg-white/[0.05] p-8 shadow-2xl backdrop-blur-2xl text-[#F0ECDD]">
      <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">Sign in</h1>
      <p className="mt-1 text-sm text-[#8BA3C5]">Access your municipality&apos;s workspace.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <ErrorNote message={error || undefined} />
        
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#8BA3C5] mb-2">
            Email
          </label>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@municipality.gov"
            className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[#F0ECDD] placeholder:text-white/30 backdrop-blur-md transition-all focus:border-[#8BA3C5] focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#8BA3C5]/30"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#8BA3C5] mb-2">
            Password
          </label>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••"
            className="w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-[#F0ECDD] placeholder:text-white/30 backdrop-blur-md transition-all focus:border-[#8BA3C5] focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-[#8BA3C5]/30"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full mt-2 inline-flex items-center justify-center rounded-xl bg-[#8BA3C5] px-4 py-3 text-sm font-semibold text-[#02122F] shadow-lg shadow-[#8BA3C5]/20 hover:bg-white transition-all duration-200 hover:scale-[1.01] disabled:opacity-50"
        >
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-white/10 text-center space-y-2">
        <p className="text-xs text-[#8BA3C5]">
          New municipality?{" "}
          <Link href="/register" className="font-medium text-white hover:text-[#8BA3C5] transition-colors underline underline-offset-2">
            Register an organization
          </Link>
        </p>
        <p className="text-xs text-[#8BA3C5]">
          Resident?{" "}
          <Link href="/join" className="font-medium text-white hover:text-[#8BA3C5] transition-colors underline underline-offset-2">
            Create an account to report a problem
          </Link>
        </p>
      </div>
    </div>
  );
}
