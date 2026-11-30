import "./page.css";
import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Answer } from "@/components/assistant/answer";
import { ErrorNote } from "@/components/ui";
import { requireSession } from "@/lib/auth";
import { apiConfigured } from "@/lib/api";
import { llmConfigured } from "@/lib/llm";
import { createClient } from "@/lib/supabase/server";
import { ask } from "./actions";

export const metadata = { title: "Assistant" };

const EXAMPLES = [
    "Which wards get the least water supply?",
    "How long does ward K/W take to close complaints?",
    "What is the complaint forecast for the next three years?",
    "What share of bulk waste generators do not process waste on site?",
    "Why is water consumption unusually high in ward K/W?",
    "Which zones have bins likely to overflow in the next 12 hours?",
    "When are the traffic peak hours, and where are the accident hotspots?",
];

export default async function AssistantPage({ searchParams }) {
    const session = await requireSession();
    const sp = await searchParams;
    const c = typeof sp.c === "string" && /^[0-9a-f-]{36}$/i.test(sp.c) ? sp.c : null;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("assistant_history", { p_conversation: c });
    const h = data ?? { conversations: [], messages: [], documents: 0, usage: { used: 0, limit: null } };
    const staff = session.role !== "citizen";
    const api = apiConfigured();
    const model = llmConfigured();

    return (
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_260px]">
            <div className="space-y-5">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[#F0ECDD]">Assistant</h1>
                    <p className="mt-1 text-sm text-[#8BA3C5]">
                        Answers come only from this workspace&apos;s uploaded documents and the published figures, with the source shown for every statement.
                    </p>
                </div>
                <ErrorNote message={typeof sp.error === "string" ? sp.error : error?.message}/>

                {h.messages.length === 0 ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.36)]">
                        <p className="text-sm font-medium text-[#8BA3C5]">Try a question:</p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {(session.role === "citizen" ? EXAMPLES.slice(0, 4) : EXAMPLES).map((q) => (
                                <form key={q} action={ask}>
                                    <input type="hidden" name="question" value={q}/>
                                    <button
                                        type="submit"
                                        className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-left text-sm text-[#F0ECDD] hover:bg-white/[0.08] hover:border-white/20 transition-all backdrop-blur-md"
                                    >
                                        {q}
                                    </button>
                                </form>
                            ))}
                        </div>
                        {h.documents === 0 ? (
                            <p className="mt-4 text-xs text-[#8BA3C5]/70">
                                No documents have been uploaded yet, so answers can draw only on the published figures.
                                {staff ? " Add policies, reports or notices under Documents." : ""}
                            </p>
                        ) : null}
                    </div>
                ) : (
                    <ol className="space-y-4">
                        {h.messages.map((m, i) =>
                            m.role === "user" ? (
                                <li
                                    key={i}
                                    className="ml-auto max-w-[85%] rounded-2xl border border-[#8BA3C5]/20 bg-[#152445]/80 px-5 py-3.5 text-sm text-[#F0ECDD] shadow-lg backdrop-blur-xl"
                                >
                                    {m.content}
                                </li>
                            ) : (
                                <li
                                    key={i}
                                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-2xl shadow-[0_8px_32px_rgba(0,0,0,0.3)] transition-all"
                                >
                                    <Answer
                                        content={m.content}
                                        citations={m.citations ?? []}
                                        mode={m.mode}
                                        charts={m.charts ?? []}
                                        animate={i === h.messages.length - 1}
                                    />
                                </li>
                            )
                        )}
                    </ol>
                )}

                <form action={ask} className="flex gap-2">
                    {c ? <input type="hidden" name="conversation" value={c}/> : null}
                    <input
                        name="question"
                        required
                        minLength={3}
                        maxLength={600}
                        autoComplete="off"
                        aria-label="Your question"
                        placeholder="Ask about wards, water, waste, complaints, or your documents"
                        className="h-12 min-w-0 flex-1 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-sm text-[#F0ECDD] placeholder:text-[#8BA3C5]/60 backdrop-blur-xl focus:border-[#8BA3C5] focus:bg-white/[0.08] focus:outline-none transition-all shadow-inner"
                    />
                    <button
                        type="submit"
                        className="rounded-xl bg-[#8BA3C5] px-6 text-sm font-semibold text-[#02122F] hover:brightness-110 shadow-lg shadow-[#8BA3C5]/20 hover:shadow-[#8BA3C5]/30 transition-all flex items-center justify-center font-medium"
                    >
                        Ask
                    </button>
                </form>
            </div>

            <aside className="space-y-4 text-sm">
                <Link
                    href="/assistant"
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-[#F0ECDD] hover:bg-white/[0.08] hover:border-white/20 backdrop-blur-xl transition-all shadow-sm"
                >
                    <Plus className="size-4" aria-hidden="true"/> New conversation
                </Link>
                <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs text-[#8BA3C5] backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.25)] space-y-1.5">
                    <p>
                        <span className="font-semibold text-[#F0ECDD]">{h.documents}</span> document{h.documents === 1 ? "" : "s"} searchable
                    </p>
                    <p>
                        <span className="font-semibold tabular-nums text-[#F0ECDD]">{h.usage.used}</span>
                        {h.usage.limit != null ? ` of ${h.usage.limit}` : ""} questions this month
                    </p>
                    <p className="pt-1 text-[#8BA3C5]/80 leading-relaxed border-t border-white/5">
                        {api
                            ? "CivicOS API: semantic search over documents, with figures, ward profiles and live complaints as tools."
                            : model
                            ? "Language model: connected (keyword search)."
                            : "Language model: not configured. Sources are shown directly."}
                    </p>
                    {staff && session.role !== "field_worker" ? (
                        <Link href="/assistant/documents" className="mt-3 inline-flex items-center gap-1.5 text-[#8BA3C5] hover:text-[#F0ECDD] underline underline-offset-4">
                            <FileText className="size-3.5" aria-hidden="true"/> Manage documents
                        </Link>
                    ) : null}
                </div>
                {h.conversations.length ? (
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 backdrop-blur-xl">
                        <p className="mb-2 px-1 text-xs font-semibold text-[#8BA3C5]">Recent</p>
                        <ul className="space-y-1">
                            {h.conversations.map((x) => (
                                <li key={x.id}>
                                    <Link
                                        href={`/assistant?c=${x.id}`}
                                        aria-current={x.id === c ? "page" : undefined}
                                        className={`block truncate rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                                            x.id === c
                                                ? "bg-white/[0.1] text-[#F0ECDD] font-medium"
                                                : "text-[#8BA3C5] hover:bg-white/[0.05] hover:text-[#F0ECDD]"
                                        }`}
                                    >
                                        {x.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : null}
            </aside>
        </div>
    );
}
