import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TestTubes, AlertCircle } from "lucide-react";

export default function Testador() {
  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Interface do Testador
          </h1>
          <p className="text-muted-foreground">
            Realize testes de qualidade e funcionalidade
          </p>
        </div>

        <Card className="p-12 text-center bg-white">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <TestTubes className="text-blue-600" size={40} />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">
            Página em Desenvolvimento
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-6">
            A interface do testador será implementada em breve. Esta tela permitirá registrar testes de qualidade com checklist de aprovação/reprovação.
          </p>
          <div className="flex items-center justify-center gap-2 p-4 bg-blue-50 rounded-lg border border-blue-200 mt-6">
            <AlertCircle size={18} className="text-blue-600" />
            <p className="text-sm text-blue-700">
              Solicite a implementação completa desta página continuando a conversa
            </p>
          </div>
        </Card>

        {/* Placeholder for future features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Funcionalidades Planejadas</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Seleção de produtos para teste</li>
              <li>✓ Checklist de testes customizável</li>
              <li>✓ Registro de falhas críticas</li>
            </ul>
          </Card>
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Workflow</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Validar produto</li>
              <li>✓ Executar testes</li>
              <li>✓ Approvar/Reprovar</li>
            </ul>
          </Card>
          <Card className="p-6 bg-white">
            <h3 className="font-bold text-foreground mb-2">Integrações</h3>
            <ul className="text-sm text-muted-foreground space-y-2">
              <li>✓ Dashboard com métricas</li>
              <li>✓ Histórico de testes</li>
              <li>✓ Relatórios de qualidade</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
