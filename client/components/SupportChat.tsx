import React, { useState, useRef, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ErrorSolution } from "@/types";
import { Send, Plus, BookOpen, Lightbulb, X } from "lucide-react";

interface SupportChatProps {
  testStep?: string;
  onClose?: () => void;
}

export const SupportChat: React.FC<SupportChatProps> = ({ testStep, onClose }) => {
  const { errorSolutions, findSimilarErrors, addErrorSolution, manuals } = useApp();
  const [messages, setMessages] = useState<{ type: "user" | "agent"; content: string }[]>([
    {
      type: "agent",
      content: `Olá! Sou seu assistente de suporte. Como posso ajudar com ${testStep ? `a etapa "${testStep}"` : "os testes"}?`,
    },
  ]);
  const [input, setInput] = useState("");
  const [suggestedSolutions, setSuggestedSolutions] = useState<ErrorSolution[]>([]);
  const [showNewError, setShowNewError] = useState(false);
  const [newErrorName, setNewErrorName] = useState("");
  const [newErrorSolution, setNewErrorSolution] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!input.trim()) return;

    // Add user message
    const userMessage = input;
    setMessages((prev) => [...prev, { type: "user", content: userMessage }]);

    // Find similar errors (AI Learning)
    const similar = findSimilarErrors(userMessage);
    setSuggestedSolutions(similar);

    // Generate agent response
    let agentResponse = "";
    if (similar.length > 0) {
      agentResponse = `Encontrei ${similar.length} erro(s) similar(es) no histórico:\n\n`;
      similar.slice(0, 2).forEach((sol) => {
        agentResponse += `📌 **${sol.errorName}**\n${sol.solution}\n\n`;
      });
      agentResponse += "Isso resolve seu problema?";
    } else {
      agentResponse = `Entendi: "${userMessage}"\n\nNão encontrei soluções anteriores para este problema. Gostaria de registrar uma nova solução para que eu aprenda com isso?\n\nClique em "Registrar Novo Erro" para documentar esse problema e sua solução.`;
    }

    setMessages((prev) => [...prev, { type: "agent", content: agentResponse }]);
    setInput("");
  };

  const handleAddNewError = () => {
    if (!newErrorName.trim() || !newErrorSolution.trim()) return;

    const newError: ErrorSolution = {
      id: `error-${Date.now()}`,
      errorName: newErrorName,
      description: messages[messages.length - 2]?.content || "Erro reportado",
      solution: newErrorSolution,
      relatedSteps: testStep ? [testStep] : [],
      frequency: 1,
      lastReported: new Date(),
    };

    addErrorSolution(newError);

    setMessages((prev) => [
      ...prev,
      {
        type: "agent",
        content: `✅ Ótimo! Registrei o erro "${newErrorName}" na biblioteca de soluções. Agora quando alguém enfrentar esse problema, poderei sugerir essa solução!`,
      },
    ]);

    setShowNewError(false);
    setNewErrorName("");
    setNewErrorSolution("");
  };

  return (
    <Card className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <Lightbulb size={18} className="text-yellow-600" />
          Suporte com IA
        </h3>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xs p-3 rounded-lg ${
                msg.type === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-gray-100 text-foreground rounded-bl-none"
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {suggestedSolutions.length > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-xs font-bold text-green-800 mb-2">
              💡 Soluções Sugeridas (da biblioteca de aprendizado):
            </p>
            <div className="space-y-2">
              {suggestedSolutions.slice(0, 3).map((sol) => (
                <div
                  key={sol.id}
                  className="text-xs bg-white p-2 rounded border border-green-200"
                >
                  <p className="font-semibold text-green-700">{sol.errorName}</p>
                  <p className="text-green-600 mt-1">{sol.solution.substring(0, 100)}...</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Reportado {sol.frequency}x • Última vez: hoje
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* New Error Form */}
      {showNewError && (
        <div className="border-t border-border p-4 space-y-3 bg-orange-50">
          <p className="text-sm font-medium text-orange-900">Registrar Novo Erro:</p>
          <input
            type="text"
            placeholder="Nome do erro"
            value={newErrorName}
            onChange={(e) => setNewErrorName(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
          />
          <textarea
            placeholder="Descrição da solução..."
            value={newErrorSolution}
            onChange={(e) => setNewErrorSolution(e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm h-20 resize-none"
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setShowNewError(false);
                setNewErrorName("");
                setNewErrorSolution("");
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              size="sm"
              onClick={handleAddNewError}
              disabled={!newErrorName.trim() || !newErrorSolution.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              Salvar Erro
            </Button>
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-border p-4 space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder="Descreva o erro ou problema..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="text-sm"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim()}
            className="bg-blue-600 hover:bg-blue-700 p-2"
          >
            <Send size={18} />
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowNewError(!showNewError)}
            className="flex-1 gap-2"
          >
            <Plus size={14} />
            Registrar Novo Erro
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-2"
          >
            <BookOpen size={14} />
            Manuais ({manuals.length})
          </Button>
        </div>
      </div>
    </Card>
  );
};
