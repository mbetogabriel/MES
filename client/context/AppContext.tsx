import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import {
  AppContextType,
  Checklist,
  ChecklistStep,
  ProductionOrder,
  AssemblySession,
  TaskStatus,
  ChecklistTask,
  ErrorSolution,
  Manual
} from "@/types";
import { getComponentShortagesForProduct } from "@/data/componentData";

const AppContext = createContext<AppContextType | undefined>(undefined);

// Predefined checklist models
const CHECKLIST_MODELS: Checklist[] = [
  {
    id: "model-1",
    name: "Montagem de Motor XYZ",
    description: "Checklist para montagem do motor modelo XYZ-2000",
    type: "montagem",
    steps: [
      {
        id: "step-1",
        title: "Preparação",
        description: "Preparação dos materiais e ferramentas",
        order: 0,
        tasks: [
          { id: "t1", title: "Verificar base do motor", status: "pending", estimatedTime: 5 },
          { id: "t2", title: "Reunir ferramentas necessárias", status: "pending", estimatedTime: 3 },
        ],
      },
      {
        id: "step-2",
        title: "Montagem",
        description: "Montagem dos componentes principais",
        order: 1,
        tasks: [
          { id: "t3", title: "Instalar eixo principal", status: "pending", estimatedTime: 10 },
          { id: "t4", title: "Colocar rolamentos", status: "pending", estimatedTime: 8 },
        ],
      },
      {
        id: "step-3",
        title: "Finalização",
        description: "Finalização e verificação",
        order: 2,
        tasks: [
          { id: "t5", title: "Reaperto de parafusos", status: "pending", estimatedTime: 5 },
          { id: "t6", title: "Inspeção final", status: "pending", estimatedTime: 4 },
        ],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    isModel: true,
  },
  {
    id: "model-2",
    name: "Montagem de Painel Elétrico ABC",
    description: "Checklist para montagem do painel elétrico ABC-45",
    type: "montagem",
    steps: [
      {
        id: "step-1",
        title: "Preparação",
        description: "Preparar base e componentes",
        order: 0,
        tasks: [
          { id: "t1", title: "Preparar painel base", status: "pending", estimatedTime: 8 },
          { id: "t2", title: "Verificar documentação", status: "pending", estimatedTime: 2 },
        ],
      },
      {
        id: "step-2",
        title: "Montagem",
        description: "Instalação de controles e cabos",
        order: 1,
        tasks: [
          { id: "t3", title: "Instalar controles", status: "pending", estimatedTime: 15 },
          { id: "t4", title: "Conectar cabos elétricos", status: "pending", estimatedTime: 12 },
        ],
      },
      {
        id: "step-3",
        title: "Teste Final",
        description: "Testes e validação",
        order: 2,
        tasks: [
          { id: "t5", title: "Testar funcionamento inicial", status: "pending", estimatedTime: 10 },
          { id: "t6", title: "Registrar resultados", status: "pending", estimatedTime: 3 },
        ],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    isModel: true,
  },
  {
    id: "model-3",
    name: "Teste de Funcionalidade Padrão",
    description: "Checklist de testes padrão de funcionalidade",
    type: "teste",
    steps: [
      {
        id: "step-1",
        title: "Testes Iniciais",
        description: "Verificações de segurança",
        order: 0,
        tasks: [
          { id: "t1", title: "Verificação visual", status: "pending", estimatedTime: 3 },
          { id: "t2", title: "Teste de isolamento", status: "pending", estimatedTime: 5 },
        ],
      },
      {
        id: "step-2",
        title: "Testes Funcionais",
        description: "Testes de operação",
        order: 1,
        tasks: [
          { id: "t3", title: "Teste de energização", status: "pending", estimatedTime: 5 },
          { id: "t4", title: "Teste de operação", status: "pending", estimatedTime: 10 },
        ],
      },
      {
        id: "step-3",
        title: "Verificação Final",
        description: "Validação de segurança",
        order: 2,
        tasks: [
          { id: "t5", title: "Verificação de segurança", status: "pending", estimatedTime: 8 },
          { id: "t6", title: "Registro de resultados", status: "pending", estimatedTime: 3 },
        ],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    isModel: true,
  },
  {
    id: "model-4",
    name: "Montagem de Unidade Controle",
    description: "Checklist para montagem da unidade de controle UC-100",
    type: "montagem",
    steps: [
      {
        id: "step-1",
        title: "Preparação",
        description: "Preparar materiais",
        order: 0,
        tasks: [
          { id: "t1", title: "Preparar chassis", status: "pending", estimatedTime: 7 },
          { id: "t2", title: "Verificar componentes", status: "pending", estimatedTime: 3 },
        ],
      },
      {
        id: "step-2",
        title: "Montagem",
        description: "Instalação dos componentes",
        order: 1,
        tasks: [
          { id: "t3", title: "Instalar processador", status: "pending", estimatedTime: 10 },
          { id: "t4", title: "Conectar interfaces", status: "pending", estimatedTime: 12 },
        ],
      },
      {
        id: "step-3",
        title: "Validação",
        description: "Testes de validação",
        order: 2,
        tasks: [
          { id: "t5", title: "Validar comunicação", status: "pending", estimatedTime: 8 },
          { id: "t6", title: "Teste de desempenho", status: "pending", estimatedTime: 6 },
        ],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    isModel: true,
  },
  {
    id: "model-5",
    name: "Teste de Segurança Elétrica",
    description: "Checklist de testes de segurança elétrica",
    type: "teste",
    steps: [
      {
        id: "step-1",
        title: "Preparação",
        description: "Verificação inicial",
        order: 0,
        tasks: [
          { id: "t1", title: "Verificação visual", status: "pending", estimatedTime: 5 },
          { id: "t2", title: "Preparar equipamento de teste", status: "pending", estimatedTime: 5 },
        ],
      },
      {
        id: "step-2",
        title: "Testes Elétricos",
        description: "Testes de segurança",
        order: 1,
        tasks: [
          { id: "t3", title: "Verificação de isolamento", status: "pending", estimatedTime: 10 },
          { id: "t4", title: "Teste de terra", status: "pending", estimatedTime: 8 },
        ],
      },
      {
        id: "step-3",
        title: "Finalização",
        description: "Certificação e registro",
        order: 2,
        tasks: [
          { id: "t5", title: "Teste de corrente", status: "pending", estimatedTime: 10 },
          { id: "t6", title: "Certificação de segurança", status: "pending", estimatedTime: 5 },
        ],
      },
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
    isModel: true,
  },
];

const PV_PRODUCTS: Record<string, string> = {
  "PV-2023-00123": "Motor XYZ-2000",
  "PV-2023-00124": "Painel ABC-45",
  "PV-2023-00125": "Unidade Controle UC-100",
  "PV-2023-00126": "Motor XYZ-1800",
  "PV-2023-00127": "Painel DEF-60",
};

const ASSEMBLERS = [
  "João Silva",
  "Maria Santos",
  "Pedro Oliveira",
  "Ana Costa",
  "Carlos Ferreira",
  "Lucia Martins",
];

const CHECKLIST_MODELS_LIST = [
  "Montagem de Motor XYZ",
  "Montagem de Painel Elétrico ABC",
  "Montagem de Unidade Controle",
  "Teste de Funcionalidade Padrão",
  "Teste de Segurança Elétrica",
];

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<"dashboard" | "gestor" | "pcp" | "montador" | "testador">("dashboard");
  const [checklists, setChecklists] = useState<Checklist[]>(CHECKLIST_MODELS);
  const [orders, setOrders] = useState<ProductionOrder[]>([
    {
      id: "order-1",
      pv: "PV-2023-00123",
      productName: "Motor XYZ-2000",
      status: "assembly",
      startedAt: new Date(Date.now() - 3600000),
      assignedTo: "João Silva",
      salesOrder: "PED-2024-001",
      checklistModel: "Montagem de Motor XYZ",
      quantity: 10,
    },
    {
      id: "order-2",
      pv: "PV-2023-00124",
      productName: "Painel ABC-45",
      status: "planning",
      salesOrder: "PED-2024-002",
      checklistModel: "Montagem de Painel Elétrico ABC",
      quantity: 5,
    },
    {
      id: "order-3",
      pv: "PV-2023-00125",
      productName: "Unidade Controle UC-100",
      status: "testing",
      assignedTo: "Maria Santos",
      salesOrder: "PED-2024-003",
      checklistModel: "Montagem de Unidade Controle",
      quantity: 8,
      startedAt: new Date(Date.now() - 7200000),
    },
  ]);
  const [assemblySession, setAssemblySession] = useState<AssemblySession | null>(null);

  // Support System States
  const [errorSolutions, setErrorSolutions] = useState<ErrorSolution[]>([
    {
      id: "error-1",
      errorName: "Painel não responde",
      description: "Painel de controle não responde aos comandos",
      solution: "1. Verificar conexão USB/Serial\n2. Reiniciar o painel\n3. Verificar drivers instalados\n4. Contatar suporte técnico",
      relatedSteps: ["Iniciar Teste", "Conectar Jiga"],
      frequency: 5,
      lastReported: new Date(Date.now() - 86400000),
    },
    {
      id: "error-2",
      errorName: "Comunicação intermitente",
      description: "Perda de sinal durante o teste",
      solution: "1. Verificar cabos de comunicação\n2. Afastar de fontes de interferência\n3. Trocar cabo se danificado\n4. Limpar contatos",
      relatedSteps: ["Iniciar Teste"],
      frequency: 3,
      lastReported: new Date(Date.now() - 172800000),
    },
  ]);

  const [manuals, setManuals] = useState<Manual[]>([
    {
      id: "manual-1",
      title: "Como Conectar a Jiga de Testes",
      content: "Guia passo a passo para conectar o painel na jiga de testes com segurança.",
      category: "Testes",
      steps: [
        "1. Desligar a alimentação da jiga",
        "2. Alinhar o conector do painel com a entrada da jiga",
        "3. Inserir lentamente até ouvir o clique de encaixe",
        "4. Verificar se todos os contatos estão em contato",
        "5. Ligar a alimentação da jiga",
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: "manual-2",
      title: "Interpretando Códigos de Erro",
      content: "Documentação dos códigos de erro mais comuns e suas soluções.",
      category: "Testes",
      steps: [
        "Erro E001: Comunicação falhou - Verificar conexão",
        "Erro E002: Timeout - Aumentar tempo de espera ou verificar velocidade",
        "Erro E003: Falha de memória - Verificar integridade do software",
        "Erro E004: Fault de hardware - Contatar suporte técnico",
      ],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]);

  const addChecklist = useCallback((checklist: Checklist) => {
    setChecklists((prev) => [...prev, checklist]);
  }, []);

  const updateChecklist = useCallback((id: string, updates: Partial<Checklist>) => {
    setChecklists((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates, updatedAt: new Date() } : c))
    );
  }, []);

  const deleteChecklist = useCallback((id: string) => {
    setChecklists((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const addOrder = useCallback((order: ProductionOrder) => {
    setOrders((prev) => [...prev, order]);
  }, []);

  const updateOrder = useCallback((id: string, updates: Partial<ProductionOrder>) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === updates.id || o.id === id ? { ...o, ...updates } : o))
    );
  }, []);

  const startAssemblySession = useCallback((pv: string, productName: string) => {
    const componentShortages = getComponentShortagesForProduct(productName);
    const session: AssemblySession = {
      id: `session-${Date.now()}`,
      pv,
      productName,
      startedAt: new Date(),
      currentStep: 0,
      componentShortages,
      steps: [
        {
          type: "kanban",
          title: "Etapa 1: Preparação (Kanban)",
          description: "Retire os componentes necessários",
          tasks: [
            { id: "task-1", title: "Base do Motor", status: "pending", estimatedTime: 5 },
            { id: "task-2", title: "Eixo Principal", status: "pending", estimatedTime: 5 },
            { id: "task-3", title: "Rolamentos", status: "pending", estimatedTime: 5 },
            { id: "task-4", title: "Parafusos M10", status: "pending", estimatedTime: 3 },
            { id: "task-5", title: "Painel de Controle", status: "pending", estimatedTime: 5 },
          ],
          elapsedTime: 0,
          completed: false,
        },
        {
          type: "documentation",
          title: "Etapa 2: Documentação",
          description: "Imprimir e verificar documentos",
          tasks: [
            { id: "task-1", title: "Ordem de Montagem", status: "pending", estimatedTime: 5 },
            { id: "task-2", title: "Checklist de Qualidade", status: "pending", estimatedTime: 3 },
            { id: "task-3", title: "Especificações Técnicas", status: "pending", estimatedTime: 2 },
            { id: "task-4", title: "Diagrama Elétrico", status: "pending", estimatedTime: 3 },
          ],
          elapsedTime: 0,
          completed: false,
        },
        {
          type: "assembly",
          title: "Etapa 3: Montagem Principal",
          description: "Executar tarefas sequenciais de montagem",
          tasks: [
            { id: "task-1", title: "Montar base", status: "pending", estimatedTime: 15 },
            { id: "task-2", title: "Instalar eixo", status: "pending", estimatedTime: 10 },
            { id: "task-3", title: "Aplicar lubrificante", status: "pending", estimatedTime: 5 },
            { id: "task-4", title: "Instalar panel", status: "pending", estimatedTime: 10 },
            { id: "task-5", title: "Verificar funcionamento", status: "pending", estimatedTime: 5 },
          ],
          elapsedTime: 0,
          completed: false,
        },
        {
          type: "final_check",
          title: "Etapa 4: Verificação Final",
          description: "Inspeção final e documentação fotográfica",
          tasks: [
            { id: "task-1", title: "Reaperto de parafusos", status: "pending", estimatedTime: 10 },
            { id: "task-2", title: "Inspeção visual", status: "pending", estimatedTime: 8 },
            { id: "task-3", title: "Capturar foto do painel", status: "pending", estimatedTime: 3 },
            { id: "task-4", title: "Gerar relatório final", status: "pending", estimatedTime: 5 },
          ],
          elapsedTime: 0,
          completed: false,
        },
      ],
      finalCheckData: {
        photoCaptured: false,
      },
    };
    setAssemblySession(session);
  }, []);

  const completeAssemblyStep = useCallback((stepIndex: number) => {
    setAssemblySession((prev) => {
      if (!prev) return null;
      const updated = { ...prev };
      updated.steps[stepIndex].completed = true;
      updated.currentStep = Math.min(stepIndex + 1, updated.steps.length - 1);
      return updated;
    });
  }, []);

  const endAssemblySession = useCallback(() => {
    setAssemblySession(null);
  }, []);

  const updateAssemblyTask = useCallback((stepIndex: number, taskId: string, status: TaskStatus) => {
    setAssemblySession((prev) => {
      if (!prev) return null;
      const updated = { ...prev };
      const task = updated.steps[stepIndex].tasks.find((t) => t.id === taskId);
      if (task) {
        task.status = status;
      }
      return updated;
    });
  }, []);

  // Support System Functions
  const addErrorSolution = useCallback((error: ErrorSolution) => {
    setErrorSolutions((prev) => [...prev, error]);
  }, []);

  const updateErrorSolution = useCallback((id: string, updates: Partial<ErrorSolution>) => {
    setErrorSolutions((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...updates, lastReported: new Date() } : e))
    );
  }, []);

  const addManual = useCallback((manual: Manual) => {
    setManuals((prev) => [...prev, manual]);
  }, []);

  const updateManual = useCallback((id: string, updates: Partial<Manual>) => {
    setManuals((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates, updatedAt: new Date() } : m))
    );
  }, []);

  const deleteManual = useCallback((id: string) => {
    setManuals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  // AI Learning: Find similar errors based on description
  const findSimilarErrors = useCallback((description: string): ErrorSolution[] => {
    const lowerDesc = description.toLowerCase();
    return errorSolutions
      .filter((error) => {
        const match = error.description.toLowerCase() + " " + error.errorName.toLowerCase();
        return match.includes(lowerDesc.substring(0, Math.min(lowerDesc.length, 20)));
      })
      .sort((a, b) => b.frequency - a.frequency);
  }, [errorSolutions]);

  const value: AppContextType = {
    currentPage,
    setCurrentPage,
    checklists,
    addChecklist,
    updateChecklist,
    deleteChecklist,
    orders,
    addOrder,
    updateOrder,
    assemblySession,
    startAssemblySession,
    completeAssemblyStep,
    updateAssemblyTask,
    endAssemblySession,
    errorSolutions,
    manuals,
    addErrorSolution,
    updateErrorSolution,
    addManual,
    updateManual,
    deleteManual,
    findSimilarErrors,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
};

export { PV_PRODUCTS, ASSEMBLERS, CHECKLIST_MODELS_LIST };
