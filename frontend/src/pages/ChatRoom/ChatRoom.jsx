import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button.jsx";
import ThemeToggle from "@/components/ui/ThemeToggle.jsx";
import {
  encryptText,
  decryptText,
  makeKeyPair,
  exportPublicKey,
  deriveSharedKey,
} from "@/crypto.js";
import {useParams} from "react-router-dom";

function ChatRoom() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isReady, setIsReady] = useState(false);
  const {roomName, username} = useParams();
  const bottomRef = useRef(null);
  const ws = useRef(null);
  const key = useRef(null);
  const pair = useRef(null);
  const myPublic = useRef(null);
  const peerPublic = useRef(null);
  const usernameRef = useRef(username);

  useEffect(() => {
    usernameRef.current = username;
  }, [username]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    let cancelled = false;
    const url = `ws://localhost:8000/ws/${encodeURIComponent(
      roomName
    )}/${encodeURIComponent(usernameRef.current)}`;
    const websocket = new WebSocket(url);
    ws.current = websocket;
    key.current = null;
    peerPublic.current = null;
    setIsReady(false);

    async function init() {
      pair.current = await makeKeyPair();
      myPublic.current = await exportPublicKey(pair.current.publicKey);

      if (cancelled) return;

      const sendMyKey = () => {
        if (websocket.readyState === WebSocket.OPEN && myPublic.current) {
          websocket.send(
            JSON.stringify({ type: "key", publicKey: myPublic.current })
          );
        }
      };

      websocket.onopen = () => {
        sendMyKey();
      };

      websocket.onmessage = async (e) => {
        const packet = JSON.parse(e.data);

        if (packet.type === "system") {
          setMessages((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: "system",
              text: packet.message,
              username: packet.username,
            },
          ]);
          return;
        }

        if (packet.type === "key") {
          if (packet.publicKey && packet.publicKey !== peerPublic.current) {
            peerPublic.current = packet.publicKey;
            key.current = await deriveSharedKey(
              pair.current.privateKey,
              packet.publicKey
            );
            setIsReady(true);
            sendMyKey();
          }
          return;
        }

        if (!key.current) return;

        let text;
        let decryptedUsername;
        try {
          // Поддерживаем и формат { iv, ciphertext }, и { payload: { iv, ciphertext } }
          const cipherData = packet.payload ?? packet;
          text = await decryptText(key.current, cipherData);
          decryptedUsername = await decryptText(key.current, packet.username)
        } catch {
          text = "Не удалось расшифровать сообщение";
        }

        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text,
            username: decryptedUsername,
          },
        ]);
      };
    }

    init();

    return () => {
      cancelled = true;
      websocket.close();
    };
  }, [roomName]);

  async function sendMessage() {
    const trimmed = input.trim();
    const socket = ws.current;
    if (!trimmed || !socket || socket.readyState !== WebSocket.OPEN) return;
    if (!key.current) return;

    const encrypted = await encryptText(key.current, trimmed);
    const encryptedUserName = await encryptText(key.current, usernameRef.current);
    socket.send(
      JSON.stringify({
        type: "chat",
        username: encryptedUserName,
        ...encrypted,
      })
    );

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "user",
        text: trimmed,
        username: usernameRef.current,
      },
    ]);
    setInput("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background px-3 py-3 text-foreground sm:px-6 sm:py-8">
      <section className="flex h-[calc(100dvh-1.5rem)] min-h-[320px] max-h-[900px] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm sm:h-[calc(100dvh-4rem)] sm:rounded-2xl">
        {/* Шапка комнаты */}
        <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Private room</p>
            <h1 className="mt-1 truncate text-base font-semibold tracking-tight sm:text-lg">{roomName}</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-border bg-muted px-3 py-1.5">
              <span className={`size-2 rounded-full ${isReady ? "bg-primary" : "bg-muted-foreground/50"}`} aria-hidden="true" />
              <span className={`text-xs font-medium ${isReady ? "text-foreground" : "text-muted-foreground"}`}>
                {isReady ? "E2E ready" : "Waiting for peer..."}
              </span>
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-hidden px-3 sm:px-6">
          {/* Сообщения */}
          <div className="min-h-0 flex-1 overflow-y-auto py-5 sm:py-6">
            <div className="flex min-h-full flex-col gap-4">
              {messages.length === 0 && (
                <div className="flex flex-1 items-center justify-center px-4 py-12 text-center">
                  <div>
                    <p className="text-sm font-medium">Your conversation starts here</p>
                    <p className="mt-1 text-sm text-muted-foreground">Messages will appear in this space.</p>
                  </div>
                </div>
              )}
              {messages.map((msg) => {
                if (msg.role === "system") {
                  return (
                    <div
                      key={msg.id}
                      className="mx-auto max-w-full rounded-full bg-muted px-3 py-1.5 text-center text-xs leading-5 text-muted-foreground"
                    >
                      {msg.text}
                    </div>
                  );
                }

                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg.id}
                    className={`flex w-full flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    {!isUser && msg.username && (
                      <span className="mb-1.5 px-1 text-xs font-medium text-muted-foreground">
                        {msg.username}
                      </span>
                    )}
                    <span
                      className={`max-w-[88%] break-words rounded-2xl px-4 py-2.5 text-sm leading-6 sm:max-w-[75%] ${
                        isUser
                          ? "rounded-br-md bg-primary text-primary-foreground"
                          : "rounded-bl-md bg-muted text-foreground"
                      }`}
                    >
                      {msg.text}
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Поле ввода */}
          <div className="flex items-center gap-2 border-t border-border py-3 sm:py-4">
            <input
              className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/50 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 sm:px-4 sm:text-sm"
              placeholder={
                isReady ? "Type a message..." : "Waiting for peer key..."
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={!isReady}
              autoFocus
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || !isReady}
              className="h-11 shrink-0 rounded-lg px-4 text-sm font-medium sm:px-5"
            >
              Send
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ChatRoom;