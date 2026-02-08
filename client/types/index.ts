// Status types
export type ChecklistStatus = "completed" | "in_progress" | "pending";
export type OrderStatus = "planning" | "assembly" | "testing" | "finalization";
export type TaskStatus = "pending" | "in_progress" | "completed" | "skipped";
export type AssemblyStepType = "kanban" | "documentation" | "assembly" | "final_check";

// Checklist
export interface ChecklistTask {
  id: string;
  title: string;
  status: TaskStatus;
  estimatedTime?: number; // in minutes
  completedAt?: Date;
}

export interface ChecklistStep {
  id: string;
  title: string;
  description: string;
  tasks: ChecklistTask[];
  order: number;
}

export interface Checklist {
  id: string;
  name: string;
  description: string;
  type: "montagem" | "teste"; // tipo de checklist
  steps: ChecklistStep[];
  createdAt: Date;
  updatedAt: Date;
  isModel: boolean;
}

// Production Order
export interface ProductionOrder {
  id: string;
  pv: string; // Product Verification code
  productName: string;
  status: OrderStatus;
  startedAt?: Date;
  completedAt?: Date;
  assignedTo?: string; // assembler name
  salesOrder?: string; // pedido de vendas
  checklistModel?: string; // modelo de checklist
  quantity?: number; // quantidade
}

// Assembly Application
export interface AssemblyTask {
  id: string;
  title: string;
  status: TaskStatus;
  estimatedTime: number; // minutes
}

export interface AssemblyStep {
  type: AssemblyStepType;
  title: string;
  description: string;
  tasks: AssemblyTask[];
  elapsedTime: number; // seconds
  completed: boolean;
}

export interface ComponentShortage {
  component: string;
  missing: number;
  affectedOrders: string[];
}

export interface AssemblySession {
  id: string;
  pv: string;
  productName: string;
  startedAt: Date;
  steps: AssemblyStep[];
  currentStep: number;
  componentShortages: ComponentShortage[]; // faltas de componentes para este produto
  finalCheckData?: {
    photoCaptured: boolean;
    photoUrl?: string;
    photoDescription?: string;
  };
}

// Dashboard metrics
export interface DashboardMetric {
  label: string;
  value: number;
  unit: string;
  trend: number; // percentage change
  trendLabel: string;
}

// Support System
export interface SupportMessage {
  id: string;
  type: "user" | "agent";
  content: string;
  timestamp: Date;
}

export interface ErrorSolution {
  id: string;
  errorName: string;
  description: string;
  solution: string;
  relatedSteps?: string[];
  frequency: number; // quantas vezes esse erro foi reportado
  lastReported: Date;
}

export interface Manual {
  id: string;
  title: string;
  content: string;
  category: string;
  steps?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SupportChat {
  id: string;
  topic: string;
  messages: SupportMessage[];
  relatedError?: ErrorSolution;
  createdAt: Date;
}

// App Context Types
export interface AppContextType {
  // Navigation
  currentPage: "dashboard" | "gestor" | "pcp" | "montador" | "testador";
  setCurrentPage: (page: "dashboard" | "gestor" | "pcp" | "montador" | "testador") => void;

  // Checklists
  checklists: Checklist[];
  addChecklist: (checklist: Checklist) => void;
  updateChecklist: (id: string, checklist: Partial<Checklist>) => void;
  deleteChecklist: (id: string) => void;

  // Orders
  orders: ProductionOrder[];
  addOrder: (order: ProductionOrder) => void;
  updateOrder: (id: string, order: Partial<ProductionOrder>) => void;

  // Assembly
  assemblySession: AssemblySession | null;
  startAssemblySession: (pv: string, productName: string) => void;
  completeAssemblyStep: (stepIndex: number) => void;
  updateAssemblyTask: (stepIndex: number, taskId: string, status: TaskStatus) => void;
  endAssemblySession: () => void;

  // Support System
  errorSolutions: ErrorSolution[];
  manuals: Manual[];
  addErrorSolution: (error: ErrorSolution) => void;
  updateErrorSolution: (id: string, error: Partial<ErrorSolution>) => void;
  addManual: (manual: Manual) => void;
  updateManual: (id: string, manual: Partial<Manual>) => void;
  deleteManual: (id: string) => void;
  findSimilarErrors: (description: string) => ErrorSolution[];
}
