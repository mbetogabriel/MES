import React, { useState } from "react";
import { useApp } from "@/context/AppContext";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ASSEMBLERS, CHECKLIST_MODELS_LIST, PV_PRODUCTS } from "@/context/AppContext";
import { Edit2, Check, Pause, Play, Trash2, Plus } from "lucide-react";

const STATUS_COLORS = {
  planning: "bg-blue-50 border-l-blue-500 text-blue-700",
  assembly: "bg-orange-50 border-l-orange-500 text-orange-700",
  testing: "bg-purple-50 border-l-purple-500 text-purple-700",
  finalization: "bg-green-50 border-l-green-500 text-green-700",
};

const STATUS_LABELS = {
  planning: "Planejamento",
  assembly: "Montagem",
  testing: "Testes",
  finalization: "Finalização",
};

export default function PCP() {
  const { orders, addOrder, updateOrder } = useApp();
  const [showNewOrderDialog, setShowNewOrderDialog] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [selectedAssemblers, setSelectedAssemblers] = useState<Record<string, string>>({});

  const [newOrderForm, setNewOrderForm] = useState({
    pv: "",
    salesOrder: "",
    quantity: 1,
    checklistModel: "",
    assembler: "",
  });

  const handleAssignAssembler = (orderId: string, assembler: string) => {
    updateOrder(orderId, { assignedTo: assembler });
    setSelectedAssemblers((prev) => ({ ...prev, [orderId]: assembler }));
  };

  const handleStatusChange = (orderId: string, newStatus: any) => {
    updateOrder(orderId, { status: newStatus });
  };

  const handleCreateOrder = () => {
    if (!newOrderForm.pv || !newOrderForm.salesOrder) {
      alert("Por favor, preencha o código PV e o pedido de vendas");
      return;
    }

    const productName = PV_PRODUCTS[newOrderForm.pv];
    if (!productName) {
      alert("Código PV inválido");
      return;
    }

    const order = {
      id: `order-${Date.now()}`,
      pv: newOrderForm.pv,
      productName: productName,
      status: "planning" as const,
      salesOrder: newOrderForm.salesOrder,
      checklistModel: newOrderForm.checklistModel || undefined,
      quantity: newOrderForm.quantity || 1,
      assignedTo: newOrderForm.assembler || undefined,
      startedAt: undefined,
      completedAt: undefined,
    };

    addOrder(order);
    setNewOrderForm({
      pv: "",
      salesOrder: "",
      quantity: 1,
      checklistModel: "",
      assembler: "",
    });
    setShowNewOrderDialog(false);
  };

  const planningOrders = orders.filter((o) => o.status === "planning");
  const assemblyOrders = orders.filter((o) => o.status === "assembly");
  const testingOrders = orders.filter((o) => o.status === "testing");
  const finalizationOrders = orders.filter((o) => o.status === "finalization");

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex items-start justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              PCP/Administrador
            </h1>
            <p className="text-muted-foreground">
              Controle de ordens de produção e alocação de recursos
            </p>
          </div>
          <Button
            onClick={() => setShowNewOrderDialog(true)}
            className="gap-2 bg-green-600 hover:bg-green-700"
          >
            <Plus size={18} />
            Novo Comando
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 bg-blue-50 border-l-4 border-l-blue-500">
            <p className="text-xs text-blue-700 font-medium">Planejamento</p>
            <p className="text-2xl font-bold text-blue-600 mt-2">{planningOrders.length}</p>
          </Card>
          <Card className="p-4 bg-orange-50 border-l-4 border-l-orange-500">
            <p className="text-xs text-orange-700 font-medium">Montagem</p>
            <p className="text-2xl font-bold text-orange-600 mt-2">{assemblyOrders.length}</p>
          </Card>
          <Card className="p-4 bg-purple-50 border-l-4 border-l-purple-500">
            <p className="text-xs text-purple-700 font-medium">Testes</p>
            <p className="text-2xl font-bold text-purple-600 mt-2">{testingOrders.length}</p>
          </Card>
          <Card className="p-4 bg-green-50 border-l-4 border-l-green-500">
            <p className="text-xs text-green-700 font-medium">Finalização</p>
            <p className="text-2xl font-bold text-green-600 mt-2">{finalizationOrders.length}</p>
          </Card>
        </div>

        {/* Kanban-style layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Planejamento */}
          <div className="bg-white rounded-lg p-4 border-t-4 border-t-blue-500">
            <h3 className="font-bold text-foreground mb-4">Planejamento</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {planningOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAssign={handleAssignAssembler}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>

          {/* Montagem */}
          <div className="bg-white rounded-lg p-4 border-t-4 border-t-orange-500">
            <h3 className="font-bold text-foreground mb-4">Montagem</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {assemblyOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAssign={handleAssignAssembler}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>

          {/* Testes */}
          <div className="bg-white rounded-lg p-4 border-t-4 border-t-purple-500">
            <h3 className="font-bold text-foreground mb-4">Testes</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {testingOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAssign={handleAssignAssembler}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>

          {/* Finalização */}
          <div className="bg-white rounded-lg p-4 border-t-4 border-t-green-500">
            <h3 className="font-bold text-foreground mb-4">Finalização</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {finalizationOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onAssign={handleAssignAssembler}
                  onStatusChange={handleStatusChange}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Order List */}
        <Card className="mt-8 p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">
            Detalhes de Todas as Ordens
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b-2 border-border">
                <tr>
                  <th className="text-left py-3 px-3 font-bold">Código</th>
                  <th className="text-left py-3 px-3 font-bold">Pedido</th>
                  <th className="text-left py-3 px-3 font-bold">Produto</th>
                  <th className="text-left py-3 px-3 font-bold">Qtd</th>
                  <th className="text-left py-3 px-3 font-bold">Modelo</th>
                  <th className="text-left py-3 px-3 font-bold">Status</th>
                  <th className="text-left py-3 px-3 font-bold">Montador</th>
                  <th className="text-left py-3 px-3 font-bold">Ações</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-border hover:bg-gray-50">
                    <td className="py-3 px-3 font-mono font-bold text-blue-600">
                      {order.id.replace("order-", "ORD-")}
                    </td>
                    <td className="py-3 px-3 text-muted-foreground">
                      {order.salesOrder || "-"}
                    </td>
                    <td className="py-3 px-3 font-medium">{order.productName}</td>
                    <td className="py-3 px-3 text-center font-bold">
                      {order.quantity || "-"}
                    </td>
                    <td className="py-3 px-3 text-xs text-muted-foreground">
                      {order.checklistModel || "-"}
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        className="px-2 py-1 text-xs rounded border border-border bg-white"
                      >
                        <option value="planning">Planejamento</option>
                        <option value="assembly">Montagem</option>
                        <option value="testing">Testes</option>
                        <option value="finalization">Finalização</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={order.assignedTo || ""}
                        onChange={(e) => handleAssignAssembler(order.id, e.target.value)}
                        className="px-2 py-1 text-xs rounded border border-border bg-white w-full"
                      >
                        <option value="">Não atribuído</option>
                        {ASSEMBLERS.map((assembler) => (
                          <option key={assembler} value={assembler}>
                            {assembler}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3 flex gap-1">
                      <button className="p-1 hover:bg-blue-100 rounded">
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* New Order Dialog */}
        <Dialog open={showNewOrderDialog} onOpenChange={setShowNewOrderDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Criar Novo Comando de Produção</DialogTitle>
              <DialogDescription>
                Adicione uma nova ordem de produção ao sistema
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Código PV *
                </label>
                <select
                  value={newOrderForm.pv}
                  onChange={(e) =>
                    setNewOrderForm({ ...newOrderForm, pv: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
                >
                  <option value="">Selecione um PV</option>
                  {Object.entries(PV_PRODUCTS).map(([pv, name]) => (
                    <option key={pv} value={pv}>
                      {pv} - {name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Pedido de Vendas *
                </label>
                <Input
                  placeholder="ex: PED-2024-001"
                  value={newOrderForm.salesOrder}
                  onChange={(e) =>
                    setNewOrderForm({ ...newOrderForm, salesOrder: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Quantidade
                </label>
                <Input
                  type="number"
                  min="1"
                  value={newOrderForm.quantity}
                  onChange={(e) =>
                    setNewOrderForm({
                      ...newOrderForm,
                      quantity: Number(e.target.value),
                    })
                  }
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Modelo de Checklist
                </label>
                <select
                  value={newOrderForm.checklistModel}
                  onChange={(e) =>
                    setNewOrderForm({
                      ...newOrderForm,
                      checklistModel: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
                >
                  <option value="">Nenhum</option>
                  {CHECKLIST_MODELS_LIST.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Montador Responsável
                </label>
                <select
                  value={newOrderForm.assembler}
                  onChange={(e) =>
                    setNewOrderForm({ ...newOrderForm, assembler: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-border rounded-lg bg-white text-sm"
                >
                  <option value="">Não atribuído</option>
                  {ASSEMBLERS.map((assembler) => (
                    <option key={assembler} value={assembler}>
                      {assembler}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4 border-t border-border">
                <Button
                  variant="outline"
                  onClick={() => setShowNewOrderDialog(false)}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  onClick={handleCreateOrder}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  Criar Comando
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

interface OrderCardProps {
  order: any;
  onAssign: (orderId: string, assembler: string) => void;
  onStatusChange: (orderId: string, status: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onAssign, onStatusChange }) => {
  const handleNextStatus = () => {
    const statusOrder = ["planning", "assembly", "testing", "finalization"];
    const currentIdx = statusOrder.indexOf(order.status);
    if (currentIdx < statusOrder.length - 1) {
      onStatusChange(order.id, statusOrder[currentIdx + 1]);
    }
  };

  return (
    <Card className="p-3 bg-white border-l-4 border-l-blue-500 hover:shadow-md transition">
      <div className="space-y-2">
        <div>
          <p className="font-bold text-sm text-foreground">{order.id.replace("order-", "ORD-")}</p>
          <p className="text-xs text-muted-foreground">{order.productName}</p>
          <p className="text-xs text-blue-600 font-medium">{order.salesOrder}</p>
        </div>

        <div className="pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground mb-1">Montador:</p>
          <select
            value={order.assignedTo || ""}
            onChange={(e) => onAssign(order.id, e.target.value)}
            className="w-full px-2 py-1 text-xs rounded border border-border bg-white"
          >
            <option value="">Não atribuído</option>
            {ASSEMBLERS.map((assembler) => (
              <option key={assembler} value={assembler}>
                {assembler}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleNextStatus}
          className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium py-1 rounded transition"
        >
          Próximo
        </button>
      </div>
    </Card>
  );
};
