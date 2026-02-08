import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Edit2, Trash2, Plus, Check, X, ChevronRight, ChevronLeft, BarChart3 } from "lucide-react";
import { Checklist, ChecklistStep, ChecklistTask, TaskStatus } from "@/types";

interface FormStep {
  id: string;
  title: string;
  description: string;
  tasks: ChecklistTask[];
}

interface FormData {
  name: string;
  description: string;
  type: "montagem" | "teste";
  steps: FormStep[];
}

export default function Gestor() {
  const { checklists, addChecklist, updateChecklist, deleteChecklist } = useApp();
  const [activeTab, setActiveTab] = useState<"checklists" | "models" | "new">("checklists");
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);
  const [showEditDialog, setShowEditDialog] = useState<Checklist | null>(null);
  const [creationPhase, setCreationPhase] = useState<"type" | "info" | "steps" | "review">("type");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const [formData, setFormData] = useState<FormData>({
    name: "",
    description: "",
    type: "montagem",
    steps: [
      {
        id: `step-${Date.now()}`,
        title: "",
        description: "",
        tasks: [{ id: "1", title: "", status: "pending" as TaskStatus, estimatedTime: 5 }],
      },
    ],
  });

  const models = checklists.filter((c) => c.isModel);
  const userChecklists = checklists.filter((c) => !c.isModel);

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      type: "montagem",
      steps: [
        {
          id: `step-${Date.now()}`,
          title: "",
          description: "",
          tasks: [{ id: "1", title: "", status: "pending" as TaskStatus, estimatedTime: 5 }],
        },
      ],
    });
    setCreationPhase("type");
    setCurrentStepIndex(0);
  };

  const handleAddStep = () => {
    setFormData({
      ...formData,
      steps: [
        ...formData.steps,
        {
          id: `step-${Date.now()}`,
          title: "",
          description: "",
          tasks: [{ id: "1", title: "", status: "pending" as TaskStatus, estimatedTime: 5 }],
        },
      ],
    });
    setCurrentStepIndex(formData.steps.length);
  };

  const handleRemoveStep = (index: number) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index),
    });
    if (currentStepIndex >= formData.steps.length - 1) {
      setCurrentStepIndex(Math.max(0, formData.steps.length - 2));
    }
  };

  const handleAddTaskToStep = (stepIndex: number) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[stepIndex].tasks.push({
      id: `task-${Date.now()}`,
      title: "",
      status: "pending" as TaskStatus,
      estimatedTime: 5,
    });
    setFormData({ ...formData, steps: updatedSteps });
  };

  const handleRemoveTaskFromStep = (stepIndex: number, taskIndex: number) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[stepIndex].tasks = updatedSteps[stepIndex].tasks.filter(
      (_, i) => i !== taskIndex
    );
    setFormData({ ...formData, steps: updatedSteps });
  };

  const handleUpdateStep = (stepIndex: number, field: string, value: string) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[stepIndex] = { ...updatedSteps[stepIndex], [field]: value };
    setFormData({ ...formData, steps: updatedSteps });
  };

  const handleUpdateTask = (
    stepIndex: number,
    taskIndex: number,
    field: string,
    value: string | number
  ) => {
    const updatedSteps = [...formData.steps];
    updatedSteps[stepIndex].tasks[taskIndex] = {
      ...updatedSteps[stepIndex].tasks[taskIndex],
      [field]: value,
    };
    setFormData({ ...formData, steps: updatedSteps });
  };

  const handleSaveChecklist = () => {
    const checklistData: Checklist = {
      id: showEditDialog?.id || `checklist-${Date.now()}`,
      name: formData.name,
      description: formData.description,
      type: formData.type,
      steps: formData.steps.map((s, idx) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        tasks: s.tasks,
        order: idx,
      })),
      createdAt: showEditDialog?.createdAt || new Date(),
      updatedAt: new Date(),
      isModel: false,
    };

    if (showEditDialog) {
      updateChecklist(showEditDialog.id, checklistData);
    } else {
      addChecklist(checklistData);
    }
    resetForm();
    setShowEditDialog(null);
  };

  const handleEditChecklist = (checklist: Checklist) => {
    setFormData({
      name: checklist.name,
      description: checklist.description,
      type: checklist.type,
      steps: checklist.steps.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        tasks: s.tasks,
      })),
    });
    setShowEditDialog(checklist);
    setCreationPhase("info");
  };

  const handleCreateFromModel = (model: Checklist) => {
    setFormData({
      name: `${model.name} - Cópia`,
      description: model.description,
      type: model.type,
      steps: model.steps.map((s) => ({
        id: `step-${Date.now()}-${Math.random()}`,
        title: s.title,
        description: s.description,
        tasks: s.tasks.map((t) => ({ ...t, status: "pending" as const })),
      })),
    });
    setCreationPhase("review");
    setActiveTab("new");
  };

  const currentStep = formData.steps[currentStepIndex];
  const isValidStep =
    currentStep && currentStep.title && currentStep.tasks.every((t) => t.title);
  const isValidChecklist =
    formData.name &&
    formData.type &&
    formData.steps.length > 0 &&
    formData.steps.every((s) => s.title && s.tasks.length > 0 && s.tasks.every((t) => t.title));

  // Calcular estatísticas dos checklists
  const calculateStats = () => {
    const completedCount = userChecklists.filter(
      (c) => c.steps.some((s) => s.tasks.some((t) => t.status === "completed"))
    ).length;

    const totalTasks = userChecklists.reduce(
      (sum, c) => sum + c.steps.reduce((s, step) => s + step.tasks.length, 0),
      0
    );

    const completedTasks = userChecklists.reduce(
      (sum, c) =>
        sum +
        c.steps.reduce(
          (s, step) => s + step.tasks.filter((t) => t.status === "completed").length,
          0
        ),
      0
    );

    const totalTime = userChecklists.reduce(
      (sum, c) =>
        sum +
        c.steps.reduce(
          (s, step) => s + step.tasks.reduce((t, task) => t + (task.estimatedTime || 0), 0),
          0
        ),
      0
    );

    return {
      checklistsCount: userChecklists.length,
      completedCount,
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      totalTime,
      averageTimePerTask: totalTasks > 0 ? Math.round(totalTime / totalTasks) : 0,
      reworkRate: completedTasks > 0 ? Math.round((completedCount / (completedCount + 1)) * 10) : 0,
    };
  };

  const stats = calculateStats();

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Gestor de Checklists
          </h1>
          <p className="text-muted-foreground">
            Crie e gerencie checklists de montagem e testes
          </p>
        </div>

        {/* Insights Section */}
        <div className="mb-8">
          <h2 className="text-lg font-bold text-foreground mb-4">Insights & Análise</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-l-blue-500">
              <p className="text-xs text-blue-700 font-medium mb-1">Checklists Criados</p>
              <p className="text-3xl font-bold text-blue-600">{stats.checklistsCount}</p>
              <p className="text-xs text-blue-600 mt-2">{stats.completedCount} em execução</p>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 border-l-4 border-l-green-500">
              <p className="text-xs text-green-700 font-medium mb-1">Taxa de Conclusão</p>
              <p className="text-3xl font-bold text-green-600">{stats.completionRate}%</p>
              <p className="text-xs text-green-600 mt-2">
                {stats.completedTasks} de {stats.totalTasks} tarefas
              </p>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 border-l-4 border-l-orange-500">
              <p className="text-xs text-orange-700 font-medium mb-1">Tempo Total Estimado</p>
              <p className="text-3xl font-bold text-orange-600">{stats.totalTime}</p>
              <p className="text-xs text-orange-600 mt-2">
                {stats.averageTimePerTask} min/tarefa
              </p>
            </Card>

            <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-l-purple-500">
              <p className="text-xs text-purple-700 font-medium mb-1">Taxa de Retrabalho</p>
              <p className="text-3xl font-bold text-purple-600">{stats.reworkRate}%</p>
              <p className="text-xs text-purple-600 mt-2">Revisões necessárias</p>
            </Card>
          </div>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as any)}
          className="mb-6"
        >
          <TabsList className="grid w-full max-w-md grid-cols-3 bg-white">
            <TabsTrigger value="checklists">
              Meus Checklists ({userChecklists.length})
            </TabsTrigger>
            <TabsTrigger value="models">
              Modelos ({models.length})
            </TabsTrigger>
            <TabsTrigger value="new">Novo Checklist</TabsTrigger>
          </TabsList>

          {/* User Checklists Tab */}
          <TabsContent value="checklists" className="space-y-6 mt-6">
            {/* Performance Table */}
            {userChecklists.length > 0 && (
              <Card className="p-6">
                <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                  <BarChart3 size={20} className="text-blue-600" />
                  Análise de Desempenho
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b-2 border-border">
                      <tr>
                        <th className="text-left py-3 px-3 font-bold">Checklist</th>
                        <th className="text-left py-3 px-3 font-bold">Tipo</th>
                        <th className="text-left py-3 px-3 font-bold">Etapas</th>
                        <th className="text-left py-3 px-3 font-bold">Tarefas</th>
                        <th className="text-left py-3 px-3 font-bold">Tempo Est.</th>
                        <th className="text-left py-3 px-3 font-bold">Conclusão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userChecklists.map((checklist) => {
                        const completedTasks = checklist.steps.reduce(
                          (sum, s) => sum + s.tasks.filter((t) => t.status === "completed").length,
                          0
                        );
                        const totalTasks = checklist.steps.reduce((sum, s) => sum + s.tasks.length, 0);
                        const totalTime = checklist.steps.reduce(
                          (sum, s) => sum + s.tasks.reduce((t, task) => t + (task.estimatedTime || 0), 0),
                          0
                        );
                        const completionRate = Math.round((completedTasks / totalTasks) * 100);

                        return (
                          <tr key={checklist.id} className="border-b border-border hover:bg-gray-50">
                            <td className="py-3 px-3">
                              <div>
                                <p className="font-medium text-foreground">{checklist.name}</p>
                                <p className="text-xs text-muted-foreground">{checklist.description}</p>
                              </div>
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`text-xs px-2 py-1 rounded-full font-medium ${
                                  checklist.type === "montagem"
                                    ? "bg-orange-100 text-orange-700"
                                    : "bg-blue-100 text-blue-700"
                                }`}
                              >
                                {checklist.type === "montagem" ? "Montagem" : "Teste"}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center font-bold">
                              {checklist.steps.length}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <span className="font-bold text-green-600">{completedTasks}</span>
                                <span className="text-muted-foreground">/</span>
                                <span className="font-medium text-foreground">{totalTasks}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-blue-600">
                              {totalTime} min
                            </td>
                            <td className="py-3 px-3">
                              <div className="flex items-center gap-2">
                                <div className="w-16 bg-gray-200 rounded-full h-2">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      completionRate >= 75
                                        ? "bg-green-500"
                                        : completionRate >= 50
                                          ? "bg-blue-500"
                                          : completionRate >= 25
                                            ? "bg-orange-500"
                                            : "bg-red-500"
                                    }`}
                                    style={{ width: `${completionRate}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold w-8 text-right">
                                  {completionRate}%
                                </span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* User Checklists Tab - Original Content */}
          <TabsContent value="checklists-grid" className="space-y-4 mt-6">
            {userChecklists.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground mb-4">
                  Nenhum checklist criado ainda
                </p>
                <Button onClick={() => setActiveTab("models")}>
                  Usar um modelo
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userChecklists.map((checklist) => (
                  <Card
                    key={checklist.id}
                    className="p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-foreground">
                            {checklist.name}
                          </h3>
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${
                              checklist.type === "montagem"
                                ? "bg-orange-100 text-orange-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {checklist.type === "montagem" ? "Montagem" : "Teste"}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {checklist.description}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-foreground mb-2">
                        Etapas: {checklist.steps.length}
                      </p>
                      <div className="space-y-2">
                        {checklist.steps.slice(0, 3).map((step) => (
                          <div key={step.id} className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-blue-500" />
                            <p className="text-xs text-muted-foreground truncate">
                              {step.title} ({step.tasks.length} tarefas)
                            </p>
                          </div>
                        ))}
                        {checklist.steps.length > 3 && (
                          <p className="text-xs text-muted-foreground italic">
                            +{checklist.steps.length - 3} mais
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditChecklist(checklist)}
                        className="flex-1 gap-2"
                      >
                        <Edit2 size={14} />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowDeleteDialog(checklist.id)}
                        className="flex-1 gap-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Deletar
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Models Tab */}
          <TabsContent value="models" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {models.map((model) => (
                <Card
                  key={model.id}
                  className="p-4 hover:shadow-md transition-shadow border-l-4 border-l-blue-500"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-foreground">{model.name}</h3>
                        <span
                          className={`text-xs px-2 py-1 rounded-full font-medium ${
                            model.type === "montagem"
                              ? "bg-orange-100 text-orange-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {model.type === "montagem" ? "Montagem" : "Teste"}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 mb-2">
                      Etapas: {model.steps.length}
                    </p>
                    <div className="space-y-1">
                      {model.steps.slice(0, 3).map((step) => (
                        <div key={step.id} className="flex items-center gap-2">
                          <Check size={14} className="text-blue-500" />
                          <p className="text-xs text-blue-800 truncate">
                            {step.title} ({step.tasks.length} tarefas)
                          </p>
                        </div>
                      ))}
                      {model.steps.length > 3 && (
                        <p className="text-xs text-blue-700 italic">
                          +{model.steps.length - 3} mais
                        </p>
                      )}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleCreateFromModel(model)}
                    className="w-full gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Copy size={16} />
                    Criar do Modelo
                  </Button>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* New Checklist Tab */}
          <TabsContent value="new" className="mt-6">
            <Card className="p-6">
              {/* Phase 1: Select Type */}
              {creationPhase === "type" && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div>
                    <h2 className="text-xl font-bold text-foreground mb-4">
                      Qual tipo de checklist você deseja criar?
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <button
                        onClick={() => {
                          setFormData({ ...formData, type: "montagem" });
                          setCreationPhase("info");
                        }}
                        className="p-6 border-2 border-gray-200 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-all text-left group"
                      >
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          🔧
                        </div>
                        <h3 className="font-bold text-foreground mb-1">Montagem</h3>
                        <p className="text-sm text-muted-foreground">
                          Para processos de montagem de produtos
                        </p>
                      </button>
                      <button
                        onClick={() => {
                          setFormData({ ...formData, type: "teste" });
                          setCreationPhase("info");
                        }}
                        className="p-6 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
                      >
                        <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">
                          ✓
                        </div>
                        <h3 className="font-bold text-foreground mb-1">Teste</h3>
                        <p className="text-sm text-muted-foreground">
                          Para processos de teste e validação
                        </p>
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      onClick={() => {
                        resetForm();
                        setShowEditDialog(null);
                      }}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}

              {/* Phase 2: Basic Info */}
              {creationPhase === "info" && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span
                        className={`text-sm px-3 py-1 rounded-full font-medium ${
                          formData.type === "montagem"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {formData.type === "montagem" ? "Montagem" : "Teste"}
                      </span>
                    </div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Nome do Checklist *
                    </label>
                    <Input
                      placeholder="ex: Montagem Motor XYZ-2000"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">
                      Descrição
                    </label>
                    <Textarea
                      placeholder="Descrição do checklist..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                      className="h-24 resize-none"
                    />
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      onClick={() => setCreationPhase("type")}
                      className="flex-1"
                    >
                      Voltar
                    </Button>
                    <Button
                      onClick={() => setCreationPhase("steps")}
                      disabled={!formData.name}
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                    >
                      Próxima Etapa
                    </Button>
                  </div>
                </div>
              )}

              {/* Phase 3: Manage Steps and Tasks */}
              {creationPhase === "steps" && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div>
                    <h2 className="text-lg font-bold text-foreground mb-4">
                      Etapas e Tarefas
                    </h2>

                    {/* Steps Navigation */}
                    <div className="flex flex-wrap gap-2 mb-6">
                      {formData.steps.map((step, idx) => (
                        <button
                          key={step.id}
                          onClick={() => setCurrentStepIndex(idx)}
                          className={`px-4 py-2 rounded-lg border-2 transition-all ${
                            currentStepIndex === idx
                              ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                              : "border-gray-200 hover:border-gray-300 text-gray-700"
                          }`}
                        >
                          Etapa {idx + 1}
                        </button>
                      ))}
                      <button
                        onClick={handleAddStep}
                        className="px-4 py-2 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 text-gray-600 hover:text-blue-600 transition-all font-medium"
                      >
                        <Plus size={16} className="inline mr-1" />
                        Adicionar
                      </button>
                    </div>

                    {/* Current Step Editor */}
                    {currentStep && (
                      <div className="border-2 border-gray-200 rounded-lg p-6 space-y-6 bg-white">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-bold text-foreground">
                            Etapa {currentStepIndex + 1}
                          </h3>
                          {formData.steps.length > 1 && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRemoveStep(currentStepIndex)}
                              className="text-red-600 hover:bg-red-50"
                            >
                              <Trash2 size={14} />
                            </Button>
                          )}
                        </div>

                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                              Título da Etapa *
                            </label>
                            <Input
                              placeholder="ex: Preparação, Montagem, Teste Final"
                              value={currentStep.title}
                              onChange={(e) =>
                                handleUpdateStep(
                                  currentStepIndex,
                                  "title",
                                  e.target.value
                                )
                              }
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                              Descrição da Etapa
                            </label>
                            <Textarea
                              placeholder="Descrição do que deve ser feito nesta etapa..."
                              value={currentStep.description}
                              onChange={(e) =>
                                handleUpdateStep(
                                  currentStepIndex,
                                  "description",
                                  e.target.value
                                )
                              }
                              className="h-20 resize-none"
                            />
                          </div>
                        </div>

                        {/* Tasks in Step */}
                        <div className="border-t border-gray-200 pt-6">
                          <div className="flex items-center justify-between mb-4">
                            <label className="block text-sm font-medium text-foreground">
                              Tarefas * ({currentStep.tasks.length})
                            </label>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddTaskToStep(currentStepIndex)}
                              className="gap-2"
                            >
                              <Plus size={14} />
                              Adicionar Tarefa
                            </Button>
                          </div>

                          <div className="space-y-3 max-h-64 overflow-y-auto">
                            {currentStep.tasks.map((task, taskIdx) => (
                              <div
                                key={task.id}
                                className="p-4 border border-border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                              >
                                <div className="flex items-start gap-3 mb-3">
                                  <div className="text-sm font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded min-w-fit">
                                    #{taskIdx + 1}
                                  </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <div className="md:col-span-2">
                                    <Input
                                      placeholder="Título da tarefa"
                                      value={task.title}
                                      onChange={(e) =>
                                        handleUpdateTask(
                                          currentStepIndex,
                                          taskIdx,
                                          "title",
                                          e.target.value
                                        )
                                      }
                                    />
                                  </div>
                                  <div>
                                    <Input
                                      type="number"
                                      min="1"
                                      placeholder="Tempo (min)"
                                      value={task.estimatedTime}
                                      onChange={(e) =>
                                        handleUpdateTask(
                                          currentStepIndex,
                                          taskIdx,
                                          "estimatedTime",
                                          Number(e.target.value)
                                        )
                                      }
                                    />
                                  </div>
                                </div>

                                {currentStep.tasks.length > 1 && (
                                  <div className="mt-3">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() =>
                                        handleRemoveTaskFromStep(
                                          currentStepIndex,
                                          taskIdx
                                        )
                                      }
                                      className="text-red-600 hover:bg-red-50"
                                    >
                                      <X size={14} className="mr-1" />
                                      Remover
                                    </Button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      onClick={() => setCreationPhase("info")}
                      className="flex-1"
                    >
                      Voltar
                    </Button>
                    <Button
                      onClick={() => setCreationPhase("review")}
                      disabled={!isValidChecklist}
                      variant="outline"
                      className="flex-1"
                    >
                      Revisar
                    </Button>
                    <Button
                      onClick={handleSaveChecklist}
                      disabled={!isValidChecklist}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      Concluir Criação
                    </Button>
                  </div>
                </div>
              )}

              {/* Phase 4: Review */}
              {creationPhase === "review" && (
                <div className="space-y-6 animate-in fade-in-50 duration-300">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border border-blue-200">
                    <div className="flex items-start gap-3 mb-4">
                      <div
                        className={`text-2xl ${
                          formData.type === "montagem" ? "text-orange-600" : "text-blue-600"
                        }`}
                      >
                        {formData.type === "montagem" ? "🔧" : "✓"}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-foreground">
                          {formData.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {formData.description}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      {formData.steps.map((step, stepIdx) => (
                        <div
                          key={step.id}
                          className="bg-white p-4 rounded-lg border border-gray-200"
                        >
                          <h4 className="font-bold text-foreground mb-2">
                            Etapa {stepIdx + 1}: {step.title}
                          </h4>
                          <p className="text-xs text-muted-foreground mb-3">
                            {step.description}
                          </p>
                          <div className="space-y-2">
                            {step.tasks.map((task, taskIdx) => (
                              <div
                                key={task.id}
                                className="flex items-center gap-2 text-sm"
                              >
                                <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                                  {taskIdx + 1}
                                </div>
                                <span className="text-foreground font-medium flex-1">
                                  {task.title}
                                </span>
                                <span className="text-muted-foreground text-xs">
                                  {task.estimatedTime} min
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 p-3 bg-white rounded border border-blue-200">
                      <p className="text-xs text-muted-foreground">
                        Total de etapas: <span className="font-bold text-foreground">{formData.steps.length}</span>
                        <br />
                        Total de tarefas:{" "}
                        <span className="font-bold text-foreground">
                          {formData.steps.reduce((sum, s) => sum + s.tasks.length, 0)}
                        </span>
                        <br />
                        Tempo estimado:{" "}
                        <span className="font-bold text-foreground">
                          {formData.steps.reduce(
                            (sum, s) =>
                              sum +
                              s.tasks.reduce(
                                (taskSum, t) => taskSum + (t.estimatedTime || 0),
                                0
                              ),
                            0
                          )}{" "}
                          minutos
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border">
                    <Button
                      variant="outline"
                      onClick={() => setCreationPhase("steps")}
                      className="flex-1"
                    >
                      Voltar
                    </Button>
                    <Button
                      onClick={handleSaveChecklist}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {showEditDialog ? "Atualizar" : "Criar"} Checklist
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <AlertDialog
          open={!!showDeleteDialog}
          onOpenChange={(open) => {
            if (!open) setShowDeleteDialog(null);
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deletar Checklist?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita. O checklist será permanentemente removido.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-3 justify-end">
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  deleteChecklist(showDeleteDialog);
                  setShowDeleteDialog(null);
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Deletar
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {/* Edit Dialog */}
      {showEditDialog && (
        <Dialog
          open={!!showEditDialog}
          onOpenChange={(open) => {
            if (!open) {
              setShowEditDialog(null);
              resetForm();
            }
          }}
        >
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Checklist: {formData.name}</DialogTitle>
              <DialogDescription>
                Atualize as informações, etapas e tarefas do checklist
              </DialogDescription>
            </DialogHeader>

            {/* Edit Info Phase */}
            {creationPhase === "info" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nome
                  </label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Descrição
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="h-20 resize-none"
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setShowEditDialog(null)}>
                    Cancelar
                  </Button>
                  <Button
                    onClick={() => setCreationPhase("steps")}
                    className="bg-blue-600"
                  >
                    Editar Etapas
                  </Button>
                </div>
              </div>
            )}

            {/* Edit Steps Phase */}
            {creationPhase === "steps" && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {formData.steps.map((step, idx) => (
                      <button
                        key={step.id}
                        onClick={() => setCurrentStepIndex(idx)}
                        className={`px-3 py-1 rounded-lg border-2 text-sm transition-all ${
                          currentStepIndex === idx
                            ? "border-blue-600 bg-blue-50 text-blue-700 font-medium"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {step.title || `Etapa ${idx + 1}`}
                      </button>
                    ))}
                    <button
                      onClick={handleAddStep}
                      className="px-3 py-1 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 text-gray-600 text-sm"
                    >
                      <Plus size={14} className="inline mr-1" />
                      Adicionar
                    </button>
                  </div>

                  {currentStep && (
                    <div className="border-2 border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Título
                        </label>
                        <Input
                          value={currentStep.title}
                          onChange={(e) =>
                            handleUpdateStep(
                              currentStepIndex,
                              "title",
                              e.target.value
                            )
                          }
                          size={25}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Descrição
                        </label>
                        <Textarea
                          value={currentStep.description}
                          onChange={(e) =>
                            handleUpdateStep(
                              currentStepIndex,
                              "description",
                              e.target.value
                            )
                          }
                          className="h-16 resize-none"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-medium">
                            Tarefas ({currentStep.tasks.length})
                          </label>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              handleAddTaskToStep(currentStepIndex)
                            }
                          >
                            <Plus size={12} />
                          </Button>
                        </div>

                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {currentStep.tasks.map((task, taskIdx) => (
                            <div key={task.id} className="flex gap-2">
                              <Input
                                placeholder="Tarefa"
                                value={task.title}
                                onChange={(e) =>
                                  handleUpdateTask(
                                    currentStepIndex,
                                    taskIdx,
                                    "title",
                                    e.target.value
                                  )
                                }
                                className="flex-1"
                              />
                              <Input
                                type="number"
                                min="1"
                                placeholder="Min"
                                value={task.estimatedTime}
                                onChange={(e) =>
                                  handleUpdateTask(
                                    currentStepIndex,
                                    taskIdx,
                                    "estimatedTime",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-20"
                              />
                              {currentStep.tasks.length > 1 && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    handleRemoveTaskFromStep(
                                      currentStepIndex,
                                      taskIdx
                                    )
                                  }
                                  className="text-red-600"
                                >
                                  <X size={14} />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setCreationPhase("info")}>
                    Voltar
                  </Button>
                  <Button
                    onClick={handleSaveChecklist}
                    disabled={!isValidChecklist}
                    className="bg-green-600"
                  >
                    Salvar Alterações
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
