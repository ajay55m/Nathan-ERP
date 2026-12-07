"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bot, ExternalLink, MessageCircle, Plus, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { getBotReply, starterQuickReplies, type BotReply } from "@/lib/chatbot";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";

interface Message extends Partial<BotReply> {
  id: number;
  from: "bot" | "user";
  text: string;
}

const welcome: Message = {
  id: 0,
  from: "bot",
  text: "Vanakkam! 👋 I'm Nathan, your shopping assistant. Ask me about products, prices, EMI, delivery or store timings.",
  quickReplies: starterQuickReplies,
};

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(true);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function send(text: string) {
    const value = text.trim();
    if (!value || typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: "user", text: value }]);
    setInput("");
    setTyping(true);
    const reply = getBotReply(value, items);
    // Small, length-based delay so replies feel natural.
    const delay = Math.min(1400, 500 + reply.text.length * 6);
    setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: "bot", ...reply }]);
      setTyping(false);
    }, delay);
  }

  const lastBot = [...messages].reverse().find((m) => m.from === "bot");

  return (
    <>
      {/* Launcher */}
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          setUnread(false);
        }}
        className={cn(
          "fixed bottom-[5.5rem] right-5 z-50 grid size-14 place-items-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-all hover:scale-105 hover:shadow-xl sm:bottom-[6.25rem] sm:right-6",
          open && "max-sm:hidden",
        )}
        aria-label={open ? "Close chat assistant" : "Open chat assistant"}
        aria-expanded={open}
      >
        {open ? <X className="size-6" /> : <MessageCircle className="size-6" />}
        {unread && !open && (
          <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-brand-orange text-[10px] font-bold ring-2 ring-white">
            1
          </span>
        )}
      </button>

      {/* Teaser bubble */}
      {unread && !open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setUnread(false);
          }}
          className="fixed bottom-[6.25rem] right-[5.25rem] z-50 hidden max-w-56 rounded-2xl rounded-br-sm border bg-white px-4 py-2.5 text-left text-sm text-slate-700 shadow-xl animate-in fade-in-0 slide-in-from-bottom-2 delay-1000 duration-500 fill-mode-both sm:right-[6rem] sm:bottom-[7rem] sm:block"
        >
          👋 Need help choosing? <span className="font-semibold text-primary">Ask Nathan</span>
        </button>
      )}

      {/* Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Chat with Nathan Agencies assistant"
          className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-white animate-in fade-in-0 slide-in-from-bottom-4 duration-300 sm:inset-auto sm:bottom-[10.5rem] sm:right-6 sm:h-[min(600px,calc(100dvh-12rem))] sm:w-[380px] sm:rounded-3xl sm:border sm:shadow-2xl sm:shadow-slate-900/20"
        >
          {/* Header */}
          <div className="flex items-center gap-3 bg-gradient-to-r from-brand-navy to-primary px-4 py-3.5 text-white">
            <span className="relative grid size-10 place-items-center rounded-full bg-white/15">
              <Bot className="size-5" />
              <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-emerald-400 ring-2 ring-primary" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-heading font-bold leading-tight">Nathan Assistant</p>
              <p className="text-xs text-blue-100">Online · usually replies instantly</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMessages([welcome]);
                nextId.current = 1;
              }}
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-white/15"
              aria-label="Restart conversation"
              title="Restart"
            >
              <RotateCcw className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-9 place-items-center rounded-full transition-colors hover:bg-white/15"
              aria-label="Close chat"
            >
              <X className="size-5" />
            </button>
          </div>

          {/* Messages */}
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-4" aria-live="polite">
            {messages.map((m) => (
              <div key={m.id} className={cn("flex flex-col animate-in fade-in-0 slide-in-from-bottom-1", m.from === "user" ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    m.from === "user"
                      ? "rounded-br-sm bg-primary text-white"
                      : "rounded-bl-sm border bg-white text-slate-700 shadow-sm",
                  )}
                >
                  {m.text}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-2">
                    {m.products.map((p) => (
                      <div key={p.id} className="flex gap-3 rounded-2xl border bg-white p-2.5 shadow-sm">
                        <Link href={`/product/${p.slug}`} onClick={() => setOpen(window.innerWidth >= 640)} className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-cover" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={() => setOpen(window.innerWidth >= 640)}
                            className="line-clamp-2 text-xs font-medium text-foreground hover:text-primary"
                          >
                            {p.name}
                          </Link>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="text-sm font-bold">
                              {formatINR(p.price)}
                              <span className="ml-1 text-[11px] font-normal text-muted-foreground line-through">{formatINR(p.mrp)}</span>
                            </span>
                            {p.inStock ? (
                              <button
                                type="button"
                                onClick={() => {
                                  addItem(p);
                                  toast.success("Added to cart", { description: p.name });
                                }}
                                className="inline-flex items-center gap-0.5 rounded-full bg-brand-orange px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-brand-orange-dark"
                              >
                                <Plus className="size-3" /> Add
                              </button>
                            ) : (
                              <span className="text-[11px] font-medium text-muted-foreground">Out of stock</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {m.links && m.links.length > 0 && (
                  <div className="mt-2 flex max-w-[92%] flex-wrap gap-2">
                    {m.links.map((l) =>
                      l.external ? (
                        <a
                          key={l.label}
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
                        >
                          {l.label} <ExternalLink className="size-3" />
                        </a>
                      ) : (
                        <Link
                          key={l.label}
                          href={l.href}
                          onClick={() => setOpen(window.innerWidth >= 640)}
                          className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-white px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-secondary"
                        >
                          {l.label} →
                        </Link>
                      ),
                    )}
                  </div>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex items-center gap-1 self-start rounded-2xl rounded-bl-sm border bg-white px-4 py-3 shadow-sm" aria-label="Assistant is typing">
                {[0, 150, 300].map((d) => (
                  <span key={d} className="size-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
                ))}
              </div>
            )}
          </div>

          {/* Quick replies */}
          {!typing && lastBot?.quickReplies && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto border-t bg-white px-4 py-2.5">
              {lastBot.quickReplies.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  className="shrink-0 rounded-full border border-primary/25 px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary hover:text-white"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t bg-white p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, EMI, delivery…"
              className="h-11 min-w-0 flex-1 rounded-full border bg-slate-50 px-4 text-[15px] outline-none transition-colors focus:border-primary focus:bg-white sm:text-sm"
              aria-label="Type your message"
              maxLength={200}
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white transition-all hover:bg-primary/90 disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="size-4.5" />
            </button>
          </form>
          <p className="flex items-center justify-center gap-1 bg-white pb-2 text-[10px] text-muted-foreground">
            <Sparkles className="size-3" /> Demo assistant · automated replies
          </p>
        </div>
      )}
    </>
  );
}
