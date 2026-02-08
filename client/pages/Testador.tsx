import React, { useState, useEffect } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PV_PRODUCTS, ASSEMBLERS } from "@/context/AppContext";
import { SupportChat } from "@/components/SupportChat";
import { ManualLibrary } from "@/components/ManualLibrary";
import { Play, Pause, CheckCircle2, XCircle, Clock, Lightbulb, BookOpen, Search } from "lucide-react";

interface TestSession {
  id: string;
  pv: string;
  productName: string;
  startedAt: Date;
  currentStep: number;
  steps: TestStep[];
}

interface TestStep {
  id: number;
  name: string;
  description: string;
  passed: boolean | null;
  notes: string;
}

export default function Testador() {
  const { orders } = useApp();
  const [testSession, setTestSession] = useState<TestSession | null>(null);
  const [pvInput, setPvInput] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [invalidPV, setInvalidPV] = useState(false);
  const [stepTimers, setStepTimers] = useState<Record<number, number>>({});
  const [paused, setPaused] = useState(false);
  const [showSupportChat, setShowSupportChat] = useState(false);
  const [showManualLibrary, setShowManualLibrary] = useState(false);
  const [selectedTester, setSelectedTester] = useState("");

  // Timer effect
  useEffect(() => {
    if (!testSession || paused) return;

    const interval = setInterval(() => {
      setStepTimers((prev) => ({
        ...prev,
        [testSession.currentStep]: (prev[testSession.currentStep] || 0) + 1,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [testSession, paused]);

  const handleValidatePV = () => {
    if (PV_PRODUCTS[pvInput]) {
      const productName = PV_PRODUCTS[pvInput];
      const newSession: TestSession = {
        id: `test-${Date.now()}`,
        pv: pvInput,
        productName,
        startedAt: new Date(),
        currentStep: 0,
        steps: [
          {
            id: 1,
            name: "Conferir",
            description: "Verificar condições físicas e documentação",
            passed: null,
            notes: "",
          },
          {
            id: 2,
            name: "Conectar Jiga",
            description: "Conectar o painel na jiga de testes",
            passed: null,
            notes: "",
          },
          {
            id: 3,
            name: "Iniciar Teste",
            description: "Executar sequência de testes de funcionalidade",
            passed: null,
            notes: "",
          },
          {
            id: 4,
            name: "Registar",
            description: "Registar resultados e gerar relatório",
            passed: null,
            notes: "",
          },
        ],
      };
      setTestSession(newSession);
      setPvInput("");
      setSearchInput("");
      setInvalidPV(false);
    } else {
      setInvalidPV(true);
    }
  };

  const handleStartOrder = (pv: string) => {
    setPvInput(pv);
    setInvalidPV(false);
  };

  // Filtrar ordens para testes
  const testerOrders = selectedTester
    ? orders
        .filter((o) => o.assignedTo === selectedTester && o.status === "testing")
        .sort((a, b) => {
          if (a.status === b.status) {
            return new Date(a.startedAt || 0).getTime() - new Date(b.startedAt || 0).getTime();
          }
          return 0;
        })
    : [];

  // Filtrar por busca
  const filteredOrders = testerOrders.filter(
    (o) =>
      o.productName.toLowerCase().includes(searchInput.toLowerCase()) ||
      o.pv.toLowerCase().includes(searchInput.toLowerCase()) ||
      o.id.toLowerCase().includes(searchInput.toLowerCase())
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleStepResult = (stepId: number, passed: boolean) => {
    setTestSession((prev) => {
      if (!prev) return null;
      const updatedSteps = prev.steps.map((step) =>
        step.id === stepId ? { ...step, passed } : step
      );
      return { ...prev, steps: updatedSteps };
    });
  };

  const handleNextStep = () => {
    setTestSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        currentStep: Math.min(prev.currentStep + 1, prev.steps.length - 1),
      };
    });
  };

  const handleUpdateNote = (stepId: number, note: string) => {
    setTestSession((prev) => {
      if (!prev) return null;
      const updatedSteps = prev.steps.map((step) =>
        step.id === stepId ? { ...step, notes: note } : step
      );
      return { ...prev, steps: updatedSteps };
    });
  };

  const handleFinishTest = () => {
    const allStepsFilled = testSession?.steps.every((step) => step.passed !== null);
    if (allStepsFilled) {
      const passedCount = testSession?.steps.filter((s) => s.passed).length;
      alert(
        `Teste finalizado!\nResultado: ${passedCount}/${testSession?.steps.length} etapas aprovadas`
      );
      setTestSession(null);
      setStepTimers({});
    }
  };

  if (!testSession) {
    return (
      <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Interface do Testador
            </h1>
            <p className="text-muted-foreground">
              Realize testes de qualidade dos produtos montados
            </p>
          </div>

          <Card className="p-8 bg-white">
            <div className="space-y-6">
              {/* Tester Selection */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Selecione o Testador *
                </label>
                <select
                  value={selectedTester}
                  onChange={(e) => setSelectedTester(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                >
                  <option value="">-- Escolha um testador --</option>
                  {ASSEMBLERS.map((assembler) => (
                    <option key={assembler} value={assembler}>
                      {assembler}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Bar */}
              {selectedTester && (
                <div>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 text-muted-foreground" size={18} />
                    <Input
                      placeholder="Buscar por produto, PV ou ordem..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              )}

              {/* Programmed Tests */}
              {selectedTester && (
                <div className="border-t border-border pt-6">
                  {filteredOrders.length > 0 ? (
                    <>
                      <p className="text-sm font-medium text-foreground mb-4">
                        🧪 Testes Programados para {selectedTester} ({filteredOrders.length})
                      </p>

                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredOrders.map((order, idx) => (
                          <button
                            key={order.id}
                            onClick={() => handleStartOrder(order.pv)}
                            className="w-full text-left p-4 rounded-lg border-2 border-gray-200 hover:border-purple-500 hover:bg-purple-50 transition-all group"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-bold text-lg text-purple-600">
                                    #{idx + 1}
                                  </span>
                                  <span className="font-semibold text-foreground">
                                    {order.id.replace("order-", "ORD-")}
                                  </span>
                                </div>
                                <p className="text-sm font-medium text-foreground">
                                  {order.productName}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {order.pv}
                                </p>
                              </div>
                              <div className="text-right">
                                <span className="inline-block px-2 py-1 rounded-full text-xs font-medium text-white bg-purple-500">
                                  Testes
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>Pedido: {order.salesOrder}</span>
                              <span>Qtd: {order.quantity}</span>
                            </div>
                            <div className="mt-2 text-right group-hover:text-purple-600 font-medium text-sm transition">
                              Clique para iniciar →
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : testerOrders.length === 0 ? (
                    <div className="p-6 bg-purple-50 rounded-lg border border-purple-200 text-center">
                      <p className="text-purple-700 font-medium">
                        ✅ Nenhum teste programado
                      </p>
                      <p className="text-purple-600 text-sm mt-1">
                        Verifique mais tarde ou com o gestor
                      </p>
                    </div>
                  ) : (
                    <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 text-center">
                      <p className="text-blue-700 font-medium">
                        🔍 Nenhum resultado encontrado
                      </p>
                      <p className="text-blue-600 text-sm mt-1">
                        Tente outra busca
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Fallback: Manual PV Entry */}
              {!selectedTester && (
                <div className="border-t border-border pt-6">
                  <p className="text-sm font-medium text-foreground mb-4">
                    Ou Selecione um Painel
                  </p>

                  <div className="grid grid-cols-1 gap-2 mb-4">
                    {Object.entries(PV_PRODUCTS).map(([pv, product]) => (
                      <button
                        key={pv}
                        onClick={() => {
                          setPvInput(pv);
                          setInvalidPV(false);
                        }}
                        className={`text-left p-3 rounded-lg border-2 transition ${
                          pvInput === pv
                            ? "border-purple-500 bg-purple-50"
                            : "border-gray-200 hover:border-purple-300 bg-white"
                        }`}
                      >
                        <span className="font-semibold text-sm text-foreground">{pv}</span>
                        <p className="text-sm text-muted-foreground">{product}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Start Button */}
              {filteredOrders.length === 0 && selectedTester && (
                <Button
                  onClick={handleValidatePV}
                  disabled={!pvInput}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white h-12 text-lg font-semibold"
                >
                  Iniciar Teste Manual
                </Button>
              )}
              {!selectedTester && (
                <div>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-muted-foreground">OU insira manualmente</span>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Buscar por PV
                    </label>
                    <Input
                      placeholder="Ex: PV-2023-00123"
                      value={pvInput}
                      onChange={(e) => {
                        setPvInput(e.target.value.toUpperCase());
                        setInvalidPV(false);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleValidatePV();
                        }
                      }}
                      className={invalidPV ? "border-red-500" : ""}
                    />
                    {invalidPV && (
                      <p className="text-red-600 text-sm mt-2">
                        PV inválido. Verifique e tente novamente.
                      </p>
                    )}
                  </div>
                  <Button
                    onClick={handleValidatePV}
                    disabled={!pvInput}
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white h-12 text-lg font-semibold"
                  >
                    Iniciar Teste
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Teste: {testSession.productName}
              </h1>
              <p className="text-sm text-muted-foreground">{testSession.pv}</p>
            </div>
            <div className="flex flex-col items-end gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Tempo desta etapa</p>
                <p className="text-3xl font-bold text-purple-600 font-mono">
                  {formatTime(stepTimers[testSession.currentStep] || 0)}
                </p>
              </div>
              {/* Support Buttons */}
              <div className="flex gap-2">
                <Button
                  onClick={() => setShowSupportChat(true)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <Lightbulb size={16} />
                  Suporte IA
                </Button>
                <Button
                  onClick={() => setShowManualLibrary(true)}
                  variant="outline"
                  size="sm"
                  className="gap-2"
                >
                  <BookOpen size={16} />
                  Manuais
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Steps Progress */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {testSession.steps.map((step, idx) => (
            <button
              key={idx}
              className={`p-3 rounded-lg font-medium text-sm transition-all ${
                idx === testSession.currentStep
                  ? "bg-purple-600 text-white shadow-lg animate-pulse"
                  : step.passed === true
                    ? "bg-green-500 text-white"
                    : step.passed === false
                      ? "bg-red-500 text-white"
                      : "bg-gray-300 text-gray-600"
              }`}
            >
              <div className="text-xs opacity-75">Etapa {idx + 1}</div>
              <div className="text-xs">{step.name}</div>
            </button>
          ))}
        </div>

        {/* Current Step */}
        <Card className="p-6 mb-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {testSession.steps[testSession.currentStep].name}
            </h2>
            <p className="text-muted-foreground">
              {testSession.steps[testSession.currentStep].description}
            </p>
          </div>

          {/* Test Details */}
          <div className="space-y-4 mb-6 pb-6 border-b border-border">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Observações / Notas
              </label>
              <textarea
                value={testSession.steps[testSession.currentStep].notes}
                onChange={(e) =>
                  handleUpdateNote(testSession.steps[testSession.currentStep].id, e.target.value)
                }
                placeholder="Registar observações sobre este teste..."
                className="w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 h-24 resize-none"
              />
            </div>

            {/* Pass/Fail Buttons */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Resultado desta Etapa
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() =>
                    handleStepResult(testSession.steps[testSession.currentStep].id, true)
                  }
                  className={`p-4 rounded-lg font-semibold transition-all border-2 flex items-center justify-center gap-2 ${
                    testSession.steps[testSession.currentStep].passed === true
                      ? "bg-green-100 border-green-500 text-green-700"
                      : "bg-white border-gray-200 text-foreground hover:border-green-500"
                  }`}
                >
                  <CheckCircle2 size={20} />
                  Aprovado
                </button>
                <button
                  onClick={() =>
                    handleStepResult(testSession.steps[testSession.currentStep].id, false)
                  }
                  className={`p-4 rounded-lg font-semibold transition-all border-2 flex items-center justify-center gap-2 ${
                    testSession.steps[testSession.currentStep].passed === false
                      ? "bg-red-100 border-red-500 text-red-700"
                      : "bg-white border-gray-200 text-foreground hover:border-red-500"
                  }`}
                >
                  <XCircle size={20} />
                  Reprovado
                </button>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setPaused(!paused)}
              className="flex-1 gap-2"
            >
              {paused ? <Play size={18} /> : <Pause size={18} />}
              {paused ? "Retomar" : "Pausar"}
            </Button>
            {testSession.currentStep < testSession.steps.length - 1 ? (
              <Button
                onClick={handleNextStep}
                disabled={testSession.steps[testSession.currentStep].passed === null}
                className="flex-1 bg-purple-600 hover:bg-purple-700 gap-2"
              >
                <CheckCircle2 size={18} />
                Próxima Etapa
              </Button>
            ) : (
              <Button
                onClick={handleFinishTest}
                disabled={testSession.steps[testSession.currentStep].passed === null}
                className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
              >
                <CheckCircle2 size={18} />
                Finalizar Teste
              </Button>
            )}
          </div>
        </Card>

        {/* Results Summary */}
        <Card className="p-6 bg-white">
          <h3 className="font-bold text-foreground mb-4">Resumo de Resultados</h3>
          <div className="space-y-2">
            {testSession.steps.map((step) => (
              <div key={step.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium text-foreground">{step.name}</span>
                <div className="flex items-center gap-2">
                  {step.passed === null ? (
                    <span className="text-xs text-muted-foreground px-2 py-1 bg-gray-200 rounded">
                      Pendente
                    </span>
                  ) : step.passed ? (
                    <span className="text-xs text-green-700 px-2 py-1 bg-green-100 rounded flex items-center gap-1">
                      <CheckCircle2 size={12} />
                      Aprovado
                    </span>
                  ) : (
                    <span className="text-xs text-red-700 px-2 py-1 bg-red-100 rounded flex items-center gap-1">
                      <XCircle size={12} />
                      Reprovado
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Support Chat Modal */}
        {showSupportChat && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-end sm:justify-center p-4">
            <Card className="w-full sm:max-w-xl h-[70vh] sm:max-h-96 flex flex-col">
              <SupportChat
                testStep={testSession.steps[testSession.currentStep]?.name}
                onClose={() => setShowSupportChat(false)}
              />
            </Card>
          </div>
        )}

        {/* Manual Library Modal - Uses its own overlay */}
        {showManualLibrary && (
          <ManualLibrary
            open={true}
            onClose={() => setShowManualLibrary(false)}
          />
        )}
      </div>
    </div>
  );
}
