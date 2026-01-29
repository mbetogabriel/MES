import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, AlertCircle } from "lucide-react";

export default function PCP() {
  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
            PCP/Administrador
          </h1>
          <p className="text-muted-foreground">
            Controle de ordens de produção e recursos
          </p>
        </div>

        <Card className="p-12 text-center bg-white">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center">
              <Users className="text-purple-600" size={40} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Página em Desenvolvimento
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            A interface PCP/Administrador será implementada em breve. Esta tela permitirá gerenciar ordens de produção com 4 status (Planejamento, Montagem, Testes, Finalização) e controlar recursos.
          </p>
          <div className="flex items-center justify-center gap-2 p-4 bg-purple-50 rounded-lg border border-purple-200 mt-6">
            <AlertCircle size={18} className="text-purple-600" />
            <p className="text-sm text-purple-700">
              Solicite a implementação completa desta página continuando a conversa
            </p>
          </div>
        </Card>

        {/* Placeholder for future features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Gerenciamento de Ordens</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Criar/Editar ordens de produção</li>
              <li>✓ Controlar status (4 estados)</li>
              <li>✓ Alterar prioridades</li>
            </ul>
          </Card>
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Alocação de Recursos</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Montadores disponíveis</li>
              <li>✓ Testadores disponíveis</li>
              <li>✓ Estações de trabalho</li>
            </ul>
          </Card>
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Ações Rápidas</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Iniciar nova ordem</li>
              <li>✓ Pausar/Retomar ordem</li>
              <li>✓ Cancelar ordem</li>
            </ul>
          </Card>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <Card className="p-4 bg-blue-50 border-l-4 border-l-blue-500">
            <p className="text-xs text-blue-700 font-medium">Ordens Ativas</p>
            <p className="text-2xl font-bold text-blue-600 mt-2">24</p>
          </Card>
          <Card className="p-4 bg-green-50 border-l-4 border-l-green-500">
            <p className="text-xs text-green-700 font-medium">Concluídas Hoje</p>
            <p className="text-2xl font-bold text-green-600 mt-2">18</p>
          </Card>
          <Card className="p-4 bg-orange-50 border-l-4 border-l-orange-500">
            <p className="text-xs text-orange-700 font-medium">Montadores</p>
            <p className="text-2xl font-bold text-orange-600 mt-2">8/12</p>
          </Card>
          <Card className="p-4 bg-red-50 border-l-4 border-l-red-500">
            <p className="text-xs text-red-700 font-medium">Atrasadas</p>
            <p className="text-2xl font-bold text-red-600 mt-2">3</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
