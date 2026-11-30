import React, { useState, useEffect } from "react";
import "./answer.css";
import { AnswerCharts } from "@/components/assistant/answer-charts";

const MODE_NOTE = {
    llm: "Written by the language model using only the sources below. Citations were checked against them.",
    extractive: "No language model is configured, so these are the retrieved sources themselves.",
    none: "Nothing relevant was found in the uploaded documents or the published figures.",
};

/** An assistant answer: progressive typewriter generation with blinking cursor, citation chips, charts, and sources. */
export function Answer({ content, citations, mode, charts = [], animate = false }) {
    const [displayedLength, setDisplayedLength] = useState(animate ? 0 : content.length);
    const [isTyping, setIsTyping] = useState(animate);

    useEffect(() => {
        if (!animate) {
            setDisplayedLength(content.length);
            setIsTyping(false);
            return;
        }

        setDisplayedLength(0);
        setIsTyping(true);

        let current = 0;
        const total = content.length;
        // Natural speed: chunks of characters every interval
        const interval = setInterval(() => {
            current += Math.min(Math.floor(Math.random() * 3) + 2, total - current);
            setDisplayedLength(current);

            if (current >= total) {
                clearInterval(interval);
                setIsTyping(false);
            }
        }, 15);

        return () => clearInterval(interval);
    }, [content, animate]);

    const activeText = content.slice(0, displayedLength);
    const parts = activeText.split(/(\[[FD]\d+\])/g);

    return (
        <div>
            <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#F0ECDD]">
                {parts.map((p, i) => {
                    const m = p.match(/^\[([FD]\d+)\]$/);
                    return m ? (
                        <a
                            key={i}
                            href={`#src-${m[1]}`}
                            className="mx-0.5 inline-block rounded-md border border-[#8BA3C5]/40 bg-[#8BA3C5]/10 px-1.5 py-0.5 align-baseline font-mono text-[10px] text-[#8BA3C5] hover:bg-[#8BA3C5]/20 backdrop-blur-sm"
                        >
                            {m[1]}
                        </a>
                    ) : (
                        <span key={i}>{p}</span>
                    );
                })}
                {isTyping && (
                    <span className="inline-block size-2 ml-1 rounded-full bg-[#8BA3C5] animate-ping align-middle opacity-90 shadow-[0_0_8px_#8BA3C5]" />
                )}
            </div>

            {!isTyping && charts.length ? <AnswerCharts charts={charts} /> : null}
            {!isTyping && mode ? <p className="mt-3 text-xs text-[#8BA3C5]/70">{MODE_NOTE[mode]}</p> : null}
            {!isTyping && citations.length ? (
                <ol className="mt-4 space-y-2 border-t border-white/10 pt-3">
                    {citations.map((c) => (
                        <li key={c.id} id={`src-${c.id}`} className="grid grid-cols-[34px_1fr] gap-2 text-xs">
                            <span className="font-mono text-[10px] text-[#8BA3C5] font-semibold">{c.id}</span>
                            {c.kind === "figure" ? (
                                <span>
                                    <span className="text-[#F0ECDD]">{c.text}</span>
                                    <span className="block text-[#8BA3C5]/70">{c.source}</span>
                                </span>
                            ) : (
                                <span>
                                    <a
                                        href={`/assistant/documents/${c.document_id}/open${c.page ? `?page=${c.page}` : ""}`}
                                        target="_blank"
                                        rel="noopener"
                                        className="text-[#F0ECDD] underline decoration-white/20 underline-offset-2 hover:decoration-[#8BA3C5]"
                                        title="Open the source document"
                                    >
                                        {c.title}
                                        {c.page ? `, page ${c.page}` : ""}
                                    </a>
                                    {c.section ? <span className="text-[#8BA3C5]/70"> · {c.section}</span> : null}
                                    <span className="mt-0.5 block leading-relaxed text-[#8BA3C5]">
                                        …{c.excerpt.split(/[«»]/).map((s, i) => (i % 2 ? <mark key={i} className="bg-transparent font-medium text-[#F0ECDD]">{s}</mark> : <span key={i}>{s}</span>))}…
                                    </span>
                                </span>
                            )}
                        </li>
                    ))}
                </ol>
            ) : null}
        </div>
    );
}
