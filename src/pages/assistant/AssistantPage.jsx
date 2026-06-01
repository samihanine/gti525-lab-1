import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import ChatMessage from "./components/ChatMessage.jsx";
import SuggestionChips from "./components/SuggestionChips.jsx";
import { suggestions, getBotResponse } from "./data/botResponses.js";

const MAX = 1000;
const INTRO =
  "Cet assistant utilise (en démonstration) les données ouvertes pour répondre à vos questions sur le réseau cyclable. Les réponses réelles arriveront avec l'API en phase 3.";

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [value, setValue] = useState("");

  function send(question) {
    const text = question.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", text },
      { role: "bot", text: getBotResponse(text) },
    ]);
    setValue("");
  }

  return (
    <>
      <PageHeader
        title="Assistant Vélobot"
        description="Démonstration de la fonction conversationnelle (mode démo, sans appel réseau)."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-4">
          <div
            className="flex min-h-64 flex-col gap-3 rounded-xl border border-border bg-background p-4"
            aria-live="polite"
          >
            <ChatMessage role="system">{INTRO}</ChatMessage>
            {messages.map((m, i) => (
              <ChatMessage key={i} role={m.role}>
                {m.text}
                {m.role === "bot" && (
                  <span className="mt-2 block text-xs text-muted">
                    Réponse générée à partir des données — mode démo
                  </span>
                )}
              </ChatMessage>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(value);
            }}
            className="flex items-start gap-2"
          >
            <div className="flex-1">
              <label htmlFor="question" className="sr-only">
                Votre question
              </label>
              <Input
                id="question"
                value={value}
                maxLength={MAX}
                onChange={(e) => setValue(e.target.value)}
                placeholder="Posez votre question sur le réseau cyclable…"
              />
              <p className="mt-1 text-right text-xs text-muted">
                {value.length} / {MAX}
              </p>
            </div>
            <Button type="submit" disabled={!value.trim()}>
              Envoyer
            </Button>
          </form>
        </div>

        <SuggestionChips suggestions={suggestions} onPick={send} />
      </div>
    </>
  );
}
