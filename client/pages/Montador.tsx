import React, { useState, useEffect, useCallback } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PV_PRODUCTS, ASSEMBLERS } from "@/context/AppContext";
import { Play, Pause, CheckCircle2, Clock, Camera, X, Search } from "lucide-react";

export default function Montador() {
  const { assemblySession, startAssemblySession, completeAssemblyStep, updateAssemblyTask, endAssemblySession, orders } = useApp();
  const [pvInput, setPvInput] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedAssembler, setSelectedAssembler] = useState("");
  const [invalidPV, setInvalidPV] = useState(false);
  const [stepTimers, setStepTimers] = useState<Record<number, number>>({});
  const [paused, setPaused] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [photoDescription, setPhotoDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<string | null>(null);

  // Timer effect
  useEffect(() => {
    if (!assemblySession || paused) return;

    const interval = setInterval(() => {
      setStepTimers((prev) => ({
        ...prev,
        [assemblySession.currentStep]: (prev[assemblySession.currentStep] || 0) + 1,
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [assemblySession, paused]);

  const handleValidatePV = () => {
    if (!selectedAssembler) {
      alert("Por favor, selecione um montador");
      return;
    }
    if (PV_PRODUCTS[pvInput]) {
      const productName = PV_PRODUCTS[pvInput];
      startAssemblySession(pvInput, productName);
      setPvInput("");
      setInvalidPV(false);
    } else {
      setInvalidPV(true);
    }
  };

  const handleStartOrder = (pv: string) => {
    const productName = PV_PRODUCTS[pv];
    if (productName) {
      startAssemblySession(pv, productName);
      setPvInput("");
      setInvalidPV(false);
    }
  };

  // Filtrar ordens do montador selecionado e ordenar por status/ordem
  const assemblerOrders = selectedAssembler
    ? orders
        .filter((o) => o.assignedTo === selectedAssembler && o.status !== "finalization")
        .sort((a, b) => {
          // Ordenar por status: planning > assembly > testing > finalization
          const statusOrder = { planning: 0, assembly: 1, testing: 2, finalization: 3 };
          return statusOrder[a.status] - statusOrder[b.status];
        })
    : [];

  // Filtrar por busca
  const filteredAssemblerOrders = assemblerOrders.filter(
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

  const handlePhotoCapture = () => {
    if (photoFile) {
      // Mark the photo task as completed
      updateAssemblyTask(assemblySession.currentStep, "task-4", "completed");
      setShowPhotoModal(false);
      setPhotoDescription("");
      setPhotoFile(null);
    }
  };

  const handleFinishAssembly = useCallback(() => {
    if (!assemblySession) return;
    const isLastStep = assemblySession.currentStep === assemblySession.steps.length - 1;
    const currentStepTasks = assemblySession.steps[assemblySession.currentStep].tasks;

    if (isLastStep && currentStepTasks[currentStepTasks.length - 1].status === "completed") {
      const totalTime = Object.values(stepTimers).reduce((a, b) => a + b, 0);
      alert(
        `✅ Montagem finalizada com sucesso!\nProduto: ${assemblySession.productName}\nTempo total: ${formatTime(totalTime)}`
      );
      // End the assembly session
      endAssemblySession();
      setStepTimers({});
    }
  }, [assemblySession, stepTimers, endAssemblySession]);

  if (!assemblySession) {
    return (
      <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Interface do Montador
            </h1>
            <p className="text-muted-foreground">
              Inicie uma nova sessão de montagem selecionando o montador e o painel
            </p>
          </div>

          <Card className="p-8 bg-white">
            <div className="space-y-6">
              {/* Assembler Selection */}
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Selecione o Montador *
                </label>
                <select
                  value={selectedAssembler}
                  onChange={(e) => setSelectedAssembler(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Escolha um montador --</option>
                  {ASSEMBLERS.map((assembler) => (
                    <option key={assembler} value={assembler}>
                      {assembler}
                    </option>
                  ))}
                </select>
              </div>

              {/* Search Bar */}
              {selectedAssembler && (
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

              {/* Programmed Orders */}
              {selectedAssembler && (
                <div className="border-t border-border pt-6">
                  {filteredAssemblerOrders.length > 0 ? (
                    <>
                      <p className="text-sm font-medium text-foreground mb-4">
                        📋 Montagens Programadas para {selectedAssembler} ({filteredAssemblerOrders.length})
                      </p>

                      <div className="space-y-2 max-h-96 overflow-y-auto">
                        {filteredAssemblerOrders.map((order, idx) => (
                          <button
                            key={order.id}
                            onClick={() => handleStartOrder(order.pv)}
                            className="w-full text-left p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-bold text-lg text-blue-600">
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
                                <span
                                  className={`inline-block px-2 py-1 rounded-full text-xs font-medium text-white ${
                                    order.status === "planning"
                                      ? "bg-blue-500"
                                      : order.status === "assembly"
                                        ? "bg-orange-500"
                                        : order.status === "testing"
                                          ? "bg-purple-500"
                                          : "bg-green-500"
                                  }`}
                                >
                                  {order.status === "planning"
                                    ? "Planejamento"
                                    : order.status === "assembly"
                                      ? "Montagem"
                                      : order.status === "testing"
                                        ? "Testes"
                                        : "Finalização"}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span>Pedido: {order.salesOrder}</span>
                              <span>Qtd: {order.quantity}</span>
                            </div>
                            <div className="mt-2 text-right group-hover:text-blue-600 font-medium text-sm transition">
                              Clique para iniciar →
                            </div>
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="p-6 bg-blue-50 rounded-lg border border-blue-200 text-center">
                      <p className="text-blue-700 font-medium">
                        ✅ Nenhuma montagem programada
                      </p>
                      <p className="text-blue-600 text-sm mt-1">
                        Verifique mais tarde ou com o gestor
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Manual PV Entry - Fallback when no assembler selected */}
              {!selectedAssembler && (
                <div className="border-t border-border pt-6">
                  <p className="text-sm font-medium text-foreground mb-4">
                    Ou selecione um Painel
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
                            ? "border-blue-500 bg-blue-50"
                            : "border-gray-200 hover:border-blue-300 bg-white"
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
              {assemblerOrders.length === 0 && selectedAssembler && (
                <Button
                  onClick={handleValidatePV}
                  disabled={!pvInput || !selectedAssembler}
                  className="w-full bg-green-600 hover:bg-green-700 text-white h-12 text-lg font-semibold"
                >
                  Iniciar Montagem Manual
                </Button>
              )}
              {!selectedAssembler && (
                <div>
                  <div className="relative mt-6 mb-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-border"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-muted-foreground">OU insira manualmente</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Código PV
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
                    disabled={!pvInput || !selectedAssembler}
                    className="w-full mt-4 bg-green-600 hover:bg-green-700 text-white h-12 text-lg font-semibold"
                  >
                    Iniciar Montagem
                  </Button>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const isLastStep = assemblySession.currentStep === assemblySession.steps.length - 1;
  const currentStepTasks = assemblySession.steps[assemblySession.currentStep].tasks;

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Montagem: {assemblySession.productName}
              </h1>
              <p className="text-sm text-muted-foreground">{assemblySession.pv}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-1">Tempo desta etapa</p>
              <p className="text-3xl font-bold text-blue-600 font-mono">
                {formatTime(stepTimers[assemblySession.currentStep] || 0)}
              </p>
            </div>
          </div>

          {/* Component Shortages Alert - Show in Step 1 */}
          {assemblySession.currentStep === 0 && assemblySession.componentShortages.length > 0 && (
            <div className="bg-red-50 border-l-4 border-l-red-500 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-bold text-red-800 mb-2">
                    ⚠️ Aviso: Componentes em Falta para Esta Montagem
                  </h3>
                  <div className="space-y-2">
                    {assemblySession.componentShortages.map((shortage, idx) => (
                      <div key={idx} className="text-sm text-red-700 bg-white p-2 rounded">
                        <span className="font-semibold">{shortage.component}:</span> <span className="font-bold text-red-600">{shortage.missing} unidades</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-red-700 mt-3 italic">
                    Verifique com o gestor antes de continuar. Use recursos disponíveis se possível.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Steps Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
          {assemblySession.steps.map((step, idx) => (
            <button
              key={idx}
              className={`p-3 rounded-lg font-medium text-sm transition-all ${
                idx === assemblySession.currentStep
                  ? "bg-blue-600 text-white shadow-lg animate-pulse"
                  : idx < assemblySession.currentStep
                    ? "bg-green-500 text-white"
                    : "bg-gray-300 text-gray-600"
              }`}
            >
              <div className="text-xs opacity-75">Etapa {idx + 1}</div>
              <div className="text-xs">{step.type === "kanban" ? "Prep" : step.type === "documentation" ? "Doc" : step.type === "assembly" ? "Mont" : "Check"}</div>
            </button>
          ))}
        </div>

        {/* Current Step */}
        <Card className="p-6 mb-6">
          <div className="mb-4">
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {assemblySession.steps[assemblySession.currentStep].title}
            </h2>
            <p className="text-muted-foreground">
              {assemblySession.steps[assemblySession.currentStep].description}
            </p>
          </div>

          {/* Tasks */}
          <div className="space-y-3">
            {currentStepTasks.slice(0, isLastStep ? -1 : undefined).map((task, taskIdx) => (
              <div
                key={task.id}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-300 transition"
              >
                <div className="flex items-start gap-4">
                  <button
                    onClick={() =>
                      updateAssemblyTask(
                        assemblySession.currentStep,
                        task.id,
                        task.status === "pending" ? "completed" : "pending"
                      )
                    }
                    className={`mt-1 flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center transition ${
                      task.status === "completed"
                        ? "bg-green-500 border-green-500"
                        : "border-gray-400 hover:border-blue-500"
                    }`}
                  >
                    {task.status === "completed" && (
                      <CheckCircle2 size={20} className="text-white" />
                    )}
                  </button>
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        task.status === "completed"
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Clock size={14} className="text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        ~{task.estimatedTime} minutos
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Photo Capture (only in final step) */}
            {isLastStep && (
              <div className="p-4 border-2 border-orange-300 bg-orange-50 rounded-lg">
                <div className="flex items-start gap-4">
                  <div className="mt-1 flex-shrink-0 w-6 h-6 rounded border-2 flex items-center justify-center border-orange-500 bg-orange-100">
                    {currentStepTasks[currentStepTasks.length - 1].status === "completed" && (
                      <CheckCircle2 size={20} className="text-orange-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`font-medium ${
                        currentStepTasks[currentStepTasks.length - 1].status === "completed"
                          ? "line-through text-muted-foreground"
                          : "text-foreground"
                      }`}
                    >
                      {currentStepTasks[currentStepTasks.length - 1].title}
                    </p>
                    <Button
                      onClick={() => setShowPhotoModal(true)}
                      className="mt-3 gap-2 bg-orange-600 hover:bg-orange-700"
                    >
                      <Camera size={16} />
                      Capturar Foto
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3 mt-6 pt-6 border-t border-border">
            <Button
              variant="outline"
              onClick={() => setPaused(!paused)}
              className="flex-1 gap-2"
            >
              {paused ? <Play size={18} /> : <Pause size={18} />}
              {paused ? "Retomar" : "Pausar"}
            </Button>
            <Button
              onClick={() => {
                if (assemblySession.currentStep === assemblySession.steps.length - 1) {
                  handleFinishAssembly();
                } else {
                  completeAssemblyStep(assemblySession.currentStep);
                }
              }}
              disabled={
                isLastStep
                  ? currentStepTasks[currentStepTasks.length - 1].status !== "completed"
                  : currentStepTasks.some((t) => t.status !== "completed")
              }
              className="flex-1 bg-green-600 hover:bg-green-700 gap-2"
            >
              <CheckCircle2 size={18} />
              {assemblySession.currentStep === assemblySession.steps.length - 1
                ? "Finalizar Montagem"
                : "Próxima Etapa"}
            </Button>
          </div>
        </Card>

        <p className="text-xs text-center text-muted-foreground">
          {isLastStep
            ? "Nota: Apenas a captura da foto é necessária para finalizar a montagem"
            : "Nota: Todas as tarefas devem ser concluídas antes de prosseguir"}
        </p>
      </div>

      {/* Photo Modal */}
      <Dialog open={showPhotoModal} onOpenChange={setShowPhotoModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Capturar Foto do Painel</DialogTitle>
            <DialogDescription>
              Tire uma foto ou carregue uma imagem do painel montado
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {photoFile ? (
              <div className="relative">
                <img
                  src={photoFile}
                  alt="Preview"
                  className="w-full h-64 object-cover rounded-lg"
                />
                <button
                  onClick={() => setPhotoFile(null)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Camera className="mx-auto mb-2 text-muted-foreground" size={32} />
                <p className="text-sm text-muted-foreground mb-3">
                  Carregue uma foto do painel montado
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        setPhotoFile(event.target?.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                  id="photo-input"
                />
                <label
                  htmlFor="photo-input"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700"
                >
                  Selecionar Foto
                </label>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Descrição (opcional)
              </label>
              <input
                type="text"
                placeholder="ex: Painel montado com todos os componentes"
                value={photoDescription}
                onChange={(e) => setPhotoDescription(e.target.value)}
                className="w-full px-3 py-2 border border-border rounded-lg"
              />
            </div>

            <div className="flex gap-3 pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={() => {
                  setShowPhotoModal(false);
                  setPhotoFile(null);
                  setPhotoDescription("");
                }}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handlePhotoCapture}
                disabled={!photoFile}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                Confirmar Foto
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
