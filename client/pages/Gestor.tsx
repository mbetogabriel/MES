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
import { Copy, Edit2, Trash2, Plus, Check, X } from "lucide-react";
import { Checklist, ChecklistTask, TaskStatus } from "@/types";

export default function Gestor() {
  const { checklists, addChecklist, updateChecklist, deleteChecklist } = useApp();
  const [activeTab, setActiveTab] = useState<"checklists" | "models" | "new">("checklists");
  const [showDeleteDialog, setShowDeleteDialog] = useState<string | null>(null);
  const [showEditDialog, setShowEditDialog] = useState<Checklist | null>(null);
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [creationStep, setCreationStep] = useState<"info" | "tasks" | "review">("info");

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    tasks: [
      { id: "1", title: "", status: "pending" as TaskStatus, estimatedTime: 5 },
    ] as ChecklistTask[],
  });

  const models = checklists.filter((c) => c.isModel);
  const userChecklists = checklists.filter((c) => !c.isModel);

  const handleAddTask = () => {
    setFormData({
      ...formData,
      tasks: [
        ...formData.tasks,
        {
          id: String(Date.now()),
          title: "",
          status: "pending" as TaskStatus,
          estimatedTime: 5,
        },
      ] as ChecklistTask[],
    });
  };

  const handleRemoveTask = (index: number) => {
    setFormData({
      ...formData,
      tasks: formData.tasks.filter((_, i) => i !== index),
    });
  };

  const handleTaskChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    const updated = [...formData.tasks];
    updated[index] = { ...updated[index], [field]: value };
    setFormData({ ...formData, tasks: updated });
  };

  const handleSaveChecklist = () => {
    if (showEditDialog) {
      updateChecklist(showEditDialog.id, {
        name: formData.name,
        description: formData.description,
        tasks: formData.tasks,
      });
    } else {
      addChecklist({
        id: `checklist-${Date.now()}`,
        name: formData.name,
        description: formData.description,
        tasks: formData.tasks,
        createdAt: new Date(),
        updatedAt: new Date(),
        isModel: false,
      });
    }
    resetForm();
    setShowEditDialog(null);
    setShowNewDialog(false);
  };

  const handleEditChecklist = (checklist: Checklist) => {
    setFormData({
      name: checklist.name,
      description: checklist.description,
      tasks: checklist.tasks,
    });
    setCreationStep("info");
    setShowEditDialog(checklist);
  };

  const handleCreateFromModel = (model: Checklist) => {
    setFormData({
      name: `${model.name} - Cópia`,
      description: model.description,
      tasks: model.tasks.map((t) => ({ ...t, status: "pending" as const })),
    });
    setShowNewDialog(true);
    setCreationStep("review");
    setActiveTab("new");
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      tasks: [
        { id: "1", title: "", status: "pending" as TaskStatus, estimatedTime: 5 },
      ] as ChecklistTask[],
    });
    setCreationStep("info");
  };

  const handleNextStep = (nextStep: "info" | "tasks" | "review") => {
    setCreationStep(nextStep);
  };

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
          <TabsContent value="checklists" className="space-y-4 mt-6">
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
                  <Card key={checklist.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-bold text-foreground">
                          {checklist.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {checklist.description}
                        </p>
                      </div>
                    </div>

                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm font-medium text-foreground mb-2">
                        Tarefas: {checklist.tasks.length}
                      </p>
                      <div className="space-y-1">
                        {checklist.tasks.slice(0, 3).map((task) => (
                          <div key={task.id} className="flex items-center gap-2">
                            <div
                              className={`w-3 h-3 rounded-full ${
                                task.status === "completed"
                                  ? "bg-green-500"
                                  : task.status === "in_progress"
                                    ? "bg-blue-500"
                                    : "bg-gray-300"
                              }`}
                            />
                            <p className="text-xs text-muted-foreground truncate">
                              {task.title}
                            </p>
                          </div>
                        ))}
                        {checklist.tasks.length > 3 && (
                          <p className="text-xs text-muted-foreground italic">
                            +{checklist.tasks.length - 3} mais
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
                      <h3 className="font-bold text-foreground">{model.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        {model.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-blue-900 mb-2">
                      Tarefas: {model.tasks.length}
                    </p>
                    <div className="space-y-1">
                      {model.tasks.slice(0, 3).map((task) => (
                        <div key={task.id} className="flex items-center gap-2">
                          <Check size={14} className="text-blue-500" />
                          <p className="text-xs text-blue-800 truncate">
                            {task.title} ({task.estimatedTime}min)
                          </p>
                        </div>
                      ))}
                      {model.tasks.length > 3 && (
                        <p className="text-xs text-blue-700 italic">
                          +{model.tasks.length - 3} mais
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
              {/* Step Indicator */}
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${creationStep === "info" || creationStep === "tasks" || creationStep === "review" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                    1
                  </div>
                  <span className="text-sm font-medium">Informações</span>
                </div>

                <div className="flex-1 h-1 mx-4 bg-gray-200">
                  <div className={`h-full transition-all ${creationStep === "tasks" || creationStep === "review" ? "w-full bg-blue-600" : "w-0"}`}></div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${creationStep === "tasks" || creationStep === "review" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                    2
                  </div>
                  <span className="text-sm font-medium">Tarefas</span>
                </div>

                <div className="flex-1 h-1 mx-4 bg-gray-200">
                  <div className={`h-full transition-all ${creationStep === "review" ? "w-full bg-blue-600" : "w-0"}`}></div>
                </div>

                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${creationStep === "review" ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-600"}`}>
                    3
                  </div>
                  <span className="text-sm font-medium">Revisar</span>
                </div>
              </div>

              <div className="space-y-6">
                {/* Step 1: Information */}
                {creationStep === "info" && (
                  <div className="space-y-6 animate-in fade-in-50 duration-300">
                    <div>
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
                        onClick={() => {
                          resetForm();
                          setShowEditDialog(null);
                        }}
                        className="flex-1"
                      >
                        Cancelar
                      </Button>
                      <Button
                        onClick={() => handleNextStep("tasks")}
                        disabled={!formData.name}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        Próxima Etapa
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 2: Tasks */}
                {creationStep === "tasks" && (
                  <div className="space-y-6 animate-in fade-in-50 duration-300">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <label className="block text-sm font-medium text-foreground">
                          Tarefas * ({formData.tasks.length})
                        </label>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleAddTask}
                          className="gap-2"
                        >
                          <Plus size={14} />
                          Adicionar Tarefa
                        </Button>
                      </div>

                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {formData.tasks.map((task, index) => (
                          <div
                            key={task.id}
                            className="p-4 border border-border rounded-lg bg-white hover:shadow-sm transition-shadow"
                          >
                            <div className="flex items-start gap-3 mb-3">
                              <div className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                #{index + 1}
                              </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                              <div className="md:col-span-2">
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                  Título da Tarefa
                                </label>
                                <Input
                                  placeholder="ex: Instalar eixo principal"
                                  value={task.title}
                                  onChange={(e) =>
                                    handleTaskChange(index, "title", e.target.value)
                                  }
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-medium text-muted-foreground mb-1">
                                  Tempo (min)
                                </label>
                                <Input
                                  type="number"
                                  min="1"
                                  value={task.estimatedTime}
                                  onChange={(e) =>
                                    handleTaskChange(
                                      index,
                                      "estimatedTime",
                                      Number(e.target.value)
                                    )
                                  }
                                />
                              </div>
                            </div>

                            {formData.tasks.length > 1 && (
                              <div className="mt-3">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleRemoveTask(index)}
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

                    <div className="flex gap-3 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        onClick={() => handleNextStep("info")}
                        className="flex-1"
                      >
                        Voltar
                      </Button>
                      <Button
                        onClick={() => handleNextStep("review")}
                        disabled={formData.tasks.some((t) => !t.title)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        Próxima Etapa
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 3: Review */}
                {creationStep === "review" && (
                  <div className="space-y-6 animate-in fade-in-50 duration-300">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="font-bold text-foreground mb-2">{formData.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{formData.description}</p>
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">
                          Tarefas ({formData.tasks.length}):
                        </p>
                        {formData.tasks.map((task, index) => (
                          <div key={task.id} className="flex items-center gap-3 text-sm">
                            <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs">
                              {index + 1}
                            </div>
                            <span className="text-foreground font-medium flex-1">{task.title}</span>
                            <span className="text-muted-foreground">{task.estimatedTime} min</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-3 p-2 bg-white rounded text-xs text-muted-foreground">
                        Tempo total estimado: {formData.tasks.reduce((sum, t) => sum + t.estimatedTime, 0)} minutos
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-border">
                      <Button
                        variant="outline"
                        onClick={() => handleNextStep("tasks")}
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
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Dialog */}
      {showEditDialog && (
        <Dialog open={!!showEditDialog} onOpenChange={(open) => {
          if (!open) {
            setShowEditDialog(null);
            resetForm();
          }
        }}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Editar Checklist: {formData.name}</DialogTitle>
              <DialogDescription>
                Atualize as informações e tarefas do checklist
              </DialogDescription>
            </DialogHeader>

            {/* Step 1: Edit Info */}
            {creationStep === "info" && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Nome do Checklist *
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
                  <Button onClick={() => handleNextStep("tasks")} className="bg-blue-600">
                    Editar Tarefas
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Edit Tasks */}
            {creationStep === "tasks" && (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <label className="block text-sm font-medium text-foreground">
                      Tarefas * ({formData.tasks.length})
                    </label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAddTask}
                      className="gap-2"
                    >
                      <Plus size={14} />
                      Adicionar
                    </Button>
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {formData.tasks.map((task, index) => (
                      <div
                        key={task.id}
                        className="p-3 border border-border rounded-lg bg-white"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                          <div className="md:col-span-2">
                            <Input
                              placeholder="Título da tarefa"
                              value={task.title}
                              onChange={(e) =>
                                handleTaskChange(index, "title", e.target.value)
                              }
                              size={25}
                            />
                          </div>
                          <div>
                            <Input
                              type="number"
                              min="1"
                              placeholder="Tempo (min)"
                              value={task.estimatedTime}
                              onChange={(e) =>
                                handleTaskChange(
                                  index,
                                  "estimatedTime",
                                  Number(e.target.value)
                                )
                              }
                            />
                          </div>
                        </div>
                        {formData.tasks.length > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleRemoveTask(index)}
                            className="w-full text-red-600 hover:bg-red-50"
                          >
                            <X size={14} className="mr-1" />
                            Remover
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => handleNextStep("info")}>
                    Voltar
                  </Button>
                  <Button
                    onClick={handleSaveChecklist}
                    disabled={!formData.name || formData.tasks.some((t) => !t.title)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Salvar Alterações
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && (
        <AlertDialog open={!!showDeleteDialog} onOpenChange={(open) => {
          if (!open) setShowDeleteDialog(null);
        }}>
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
    </div>
  );
}
