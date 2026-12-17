"use client";

import { useEffect, useRef, useState } from "react";
import { json } from "stream/consumers";

//Shape of card
type Card = {
  title: string;
  price: number;
  regularPrice: number | null;
  image: string | null;
  url: string;
  sizesInStock: string;
};

//shape of message
type Msg = {
  role: "user" | "bot";
  text: string | null;
  cards?: Card[];
};

//Greeting Message
const Greeting: Msg = {
  role: "bot",
  text: "Assalam o Alaikum! Main aapki kya madad kar sakta hoon?",
};
export default function ChatUI() {
  const [messages, setMessages] = useState<Msg[]>([Greeting]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let id = localStorage.getItem("bustangi_sid");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("bustangi_sid", id);
    }
    setSessionId(id);

    //get chat
    const saved = localStorage.getItem("bustangi_chat");
    if (saved) {
      setMessages(JSON.parse(saved));
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("bustangi_chat", JSON.stringify(messages.slice(-50)));
  }, [messages, loaded]);

  async function send() {
    console.log("API URL:", process.env.NEXT_PUBLIC_API_URL);
    let text = input.trim();

    if (!text || !sessionId || loading) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    let endPoint = "/chat";

    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endPoint}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId, message: text }),
      });

      const data = await res.json().catch(() => null);
      console.log("Data:", data);

      if (!res.ok) {
        console.log(res);
        return;
      }
      const reply = res.ok
        ? data.message
        : data.error || "Something wen't wrong!";
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: reply,
          cards: res.ok ? data.data : [],
        },
      ]);
    } catch (e) {
      console.log(e);
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Connection error, try again!",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex h-screen max-w-md flex-col">
      <header className="border-b p-4 font-semibold">Bustangi Assistant</header>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "self-end" : "self-start"}
          >
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] rounded-2xl bg-gray-800 px-4 py-2 text-white"
                  : "max-w-[85%] rounded-2xl bg-gray-100 px-4 py-2"
              }
            >
              {m.text}
            </div>

            {m.cards && m.cards.length > 0 && (
              <div className="mt-2 flex gap-3 overflow-x-auto">
                {m.cards.map((c) => (
                  <a
                    key={c.url}
                    href={c.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-40 shrink-0 overflow-hidden rounded-xl border"
                  >
                    {c.image && (
                      <img
                        src={c.image}
                        alt={c.title}
                        className="h-36 w-full object-cover"
                      />
                    )}
                    <div className="p-2 text-sm">
                      <div>{c.title}</div>
                      <div className="mt-1 font-semibold">
                        Rs {c.price}
                        {c.regularPrice && c.regularPrice > c.price && (
                          <span className="ml-1 font-normal text-gray-400 line-through">
                            Rs {c.regularPrice}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {c.sizesInStock.length
                          ? `Sizes: ${c.sizesInStock}`
                          : "Sold out"}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && <div className="self-start text-gray-400">Typing...</div>}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 border-t p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          className="flex-1 rounded-full border px-4 py-2"
          placeholder="Apna message likhein..."
        />
        <button
          onClick={send}
          disabled={loading}
          className="rounded-full bg-gray-800 px-5 text-white disabled:opacity-50"
        >
          Send
        </button>
      </div>
    </main>
  );
}
