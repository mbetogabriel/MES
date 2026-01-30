import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Manual } from "@/types";
import { BookOpen, Plus, Edit2, Trash2, X } from "lucide-react";

interface ManualLibraryProps {
  open?: boolean;
  onClose?: () => void;
}

export const ManualLibrary: React.FC<ManualLibraryProps> = ({ open = true, onClose }) => {
  const { manuals, addManual, updateManual, deleteManual } = useApp();
  const [selectedManual, setSelectedManual] = useState<Manual | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "Testes",
    steps: [] as string[],
  });

  const handleNewManual = () => {
    setFormData({
      title: "",
      content: "",
      category: "Testes",
      steps: [],
    });
    setSelectedManual(null);
    setShowForm(true);
  };

  const handleEditManual = (manual: Manual) => {
    setFormData({
      title: manual.title,
      content: manual.content,
      category: manual.category,
      steps: manual.steps || [],
    });
    setSelectedManual(manual);
    setShowForm(true);
  };

  const handleSaveManual = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Preenchimento título e conteúdo");
      return;
    }

    if (selectedManual) {
      updateManual(selectedManual.id, {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        steps: formData.steps,
      });
    } else {
      addManual({
        id: `manual-${Date.now()}`,
        title: formData.title,
        content: formData.content,
        category: formData.category,
        steps: formData.steps,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    setShowForm(false);
    setFormData({
      title: "",
      content: "",
      category: "Testes",
      steps: [],
    });
  };

  const handleAddStep = () => {
    setFormData({
      ...formData,
      steps: [...formData.steps, ""],
    });
  };

  const handleUpdateStep = (index: number, value: string) => {
    const newSteps = [...formData.steps];
    newSteps[index] = value;
    setFormData({ ...formData, steps: newSteps });
  };

  const handleRemoveStep = (index: number) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index),
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-4xl max-h-96 flex flex-col bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BookOpen size={24} className="text-blue-600" />
            Biblioteca de Manuais
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-lg transition"
            >
              <X size={24} />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto flex gap-4 p-6">
          {/* List */}
          <div className="flex-1">
            <div className="space-y-3 mb-4">
              {manuals.map((manual) => (
                <Card
                  key={manual.id}
                  className="p-3 cursor-pointer hover:border-blue-300 border-2 transition"
                  onClick={() => setSelectedManual(manual)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-bold text-foreground">{manual.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        {manual.category} • {manual.steps?.length || 0} passos
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditManual(manual);
                        }}
                        className="p-1 hover:bg-blue-100 rounded"
                      >
                        <Edit2 size={16} className="text-blue-600" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteId(manual.id);
                        }}
                        className="p-1 hover:bg-red-100 rounded"
                      >
                        <Trash2 size={16} className="text-red-600" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Button onClick={handleNewManual} className="w-full gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus size={16} />
              Novo Manual
            </Button>
          </div>

          {/* Preview */}
          {selectedManual && !showForm && (
            <div className="flex-1 border-l border-border pl-4">
              <div>
                <h3 className="text-lg font-bold text-foreground mb-2">{selectedManual.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{selectedManual.content}</p>

                {selectedManual.steps && selectedManual.steps.length > 0 && (
                  <div>
                    <p className="font-semibold text-foreground mb-2">Passos:</p>
                    <ol className="space-y-2 ml-4">
                      {selectedManual.steps.map((step, idx) => (
                        <li key={idx} className="text-sm text-foreground list-decimal">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* New/Edit Manual Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedManual ? "Editar Manual" : "Novo Manual"}
            </DialogTitle>
            <DialogDescription>
              Crie ou atualize documentação para a biblioteca de suporte
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Título *
              </label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Categoria
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg"
              >
                <option>Testes</option>
                <option>Montagem</option>
                <option>Operação</option>
                <option>Manutenção</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Conteúdo *
              </label>
              <Textarea
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="h-24"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-foreground">
                  Passos (opcional)
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddStep}
                >
                  <Plus size={14} className="mr-1" />
                  Adicionar Passo
                </Button>
              </div>

              <div className="space-y-2 max-h-32 overflow-y-auto">
                {formData.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-2">
                    <span className="text-sm font-medium text-muted-foreground w-6">
                      {idx + 1}.
                    </span>
                    <Input
                      value={step}
                      onChange={(e) => handleUpdateStep(idx, e.target.value)}
                      placeholder={`Passo ${idx + 1}`}
                      className="flex-1"
                    />
                    {formData.steps.length > 1 && (
                      <button
                        onClick={() => handleRemoveStep(idx)}
                        className="p-1 hover:bg-red-100 rounded"
                      >
                        <X size={16} className="text-red-600" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4 border-t border-border">
              <Button
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={handleSaveManual}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
              >
                {selectedManual ? "Atualizar" : "Criar"} Manual
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      {deleteId && (
        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Deletar Manual?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-3 justify-end">
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  deleteManual(deleteId);
                  setDeleteId(null);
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
};
