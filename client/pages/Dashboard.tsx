import React, { useState } from "react";
import { TrendingUp, TrendingDown, AlertCircle, Package, BarChart3, PieChart } from "lucide-react";
import { Card } from "@/components/ui/card";

interface MetricCard {
  label: string;
  value: number;
  unit: string;
  trend: number;
  trendDirection: "up" | "down";
  description: string;
  bgGradient: string;
  textColor: string;
  status: "success" | "warning" | "pending" | "error";
}

interface MonthlyData {
  month: string;
  production: number;
  efficiency: number;
  rework: number;
}

interface ModelData {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export default function Dashboard() {
  const [metrics, setMetrics] = useState<MetricCard[]>([
    {
      label: "Produção Hoje",
      value: 142,
      unit: "unidades",
      trend: 12,
      trendDirection: "up",
      description: "vs ontem",
      bgGradient: "from-green-500/10 to-green-600/10",
      textColor: "text-green-600",
      status: "success",
    },
    {
      label: "Eficiência",
      value: 94.5,
      unit: "%",
      trend: 2.3,
      trendDirection: "up",
      description: "vs meta",
      bgGradient: "from-blue-500/10 to-blue-600/10",
      textColor: "text-blue-600",
      status: "pending",
    },
    {
      label: "Montagens em Andamento",
      value: 18,
      unit: "ordens",
      trend: -2,
      trendDirection: "down",
      description: "vs semana passada",
      bgGradient: "from-orange-500/10 to-orange-600/10",
      textColor: "text-orange-600",
      status: "warning",
    },
    {
      label: "Testes Pendentes",
      value: 24,
      unit: "itens",
      trend: 8,
      trendDirection: "up",
      description: "vs ontem",
      bgGradient: "from-red-500/10 to-red-600/10",
      textColor: "text-red-600",
      status: "error",
    },
  ]);

  const [componentShortages] = useState([
    { component: "Rolamentos", missing: 5, orders: "ORD-001, ORD-003" },
    { component: "Parafusos M10", missing: 12, orders: "ORD-002" },
    { component: "Painel de Controle", missing: 3, orders: "ORD-004" },
  ]);

  // Dados dos últimos 6 meses
  const monthlyData: MonthlyData[] = [
    { month: "Agosto", production: 420, efficiency: 87, rework: 12 },
    { month: "Setembro", production: 485, efficiency: 89, rework: 10 },
    { month: "Outubro", production: 520, efficiency: 91, rework: 8 },
    { month: "Novembro", production: 495, efficiency: 92, rework: 9 },
    { month: "Dezembro", production: 610, efficiency: 94, rework: 7 },
    { month: "Janeiro", production: 642, efficiency: 94.5, rework: 6 },
  ];

  // Modelos mais montados
  const topModels: ModelData[] = [
    { name: "Motor XYZ-2000", count: 148, percentage: 28, color: "#ef4444" },
    { name: "Painel ABC-45", count: 132, percentage: 25, color: "#f97316" },
    { name: "Unidade UC-100", count: 115, percentage: 22, color: "#eab308" },
    { name: "Motor XYZ-1800", count: 98, percentage: 18, color: "#3b82f6" },
    { name: "Painel DEF-60", count: 40, percentage: 7, color: "#8b5cf6" },
  ];

  const maxProduction = Math.max(...monthlyData.map(m => m.production));

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-50 to-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
            Dashboard de Produção
          </h1>
          <p className="text-muted-foreground">
            Visão em tempo real das métricas principais da produção
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <Card
              key={index}
              className={`bg-gradient-to-br ${metric.bgGradient} border-2 border-white hover:shadow-lg transition-all duration-300 overflow-hidden group`}
            >
              <div className="p-6 relative overflow-hidden">
                <div className="mb-4">
                  <p className="text-sm font-medium text-muted-foreground mb-2">
                    {metric.label}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-4xl font-bold ${metric.textColor} whitespace-nowrap`}>
                      {metric.value.toFixed(metric.unit === "%" ? 1 : 0)}
                    </span>
                    <span className="text-lg text-muted-foreground font-medium">
                      {metric.unit}
                    </span>
                  </div>

                  <div
                    className={`w-3 h-3 rounded-full mt-3 ${
                      metric.status === "success"
                        ? "bg-green-500"
                        : metric.status === "warning"
                          ? "bg-orange-500"
                          : metric.status === "pending"
                            ? "bg-blue-500"
                            : "bg-red-500"
                    } animate-pulse`}
                  />
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-white/20">
                  <div
                    className={`flex items-center gap-1 ${
                      metric.trendDirection === "up"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {metric.trendDirection === "up" ? (
                      <TrendingUp size={16} />
                    ) : (
                      <TrendingDown size={16} />
                    )}
                    <span className="font-semibold">
                      {Math.abs(metric.trend)}%
                    </span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {metric.description}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Production Chart */}
          <Card className="bg-white">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 size={20} className="text-blue-600" />
                <h3 className="text-lg font-bold text-foreground">
                  Produção dos Últimos 6 Meses
                </h3>
              </div>
              
              <div className="space-y-4">
                {monthlyData.map((data, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-foreground">{data.month}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold text-blue-600">
                          {data.production}
                        </span>
                        <span className="text-xs text-muted-foreground">unidades</span>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-300"
                        style={{ width: `${(data.production / maxProduction) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900">
                  <span className="font-bold">Crescimento:</span> 52.9% nos últimos 6 meses
                </p>
              </div>
            </div>
          </Card>

          {/* Models Distribution */}
          <Card className="bg-white">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-6">
                <PieChart size={20} className="text-orange-600" />
                <h3 className="text-lg font-bold text-foreground">
                  Modelos Mais Montados
                </h3>
              </div>

              <div className="space-y-3">
                {topModels.map((model, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 flex-1">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: model.color }}
                        />
                        <span className="font-medium text-foreground truncate">
                          {model.name}
                        </span>
                      </div>
                      <span className="text-right">
                        <span className="font-bold text-foreground">{model.count}</span>
                        <span className="text-muted-foreground text-xs ml-2">
                          ({model.percentage}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${model.percentage}%`,
                          backgroundColor: model.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
                <p className="text-sm text-orange-900">
                  <span className="font-bold">Total Montado:</span> 533 unidades
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Efficiency and Rework Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Efficiency Trend */}
          <Card className="bg-white lg:col-span-2">
            <div className="p-6">
              <h3 className="text-lg font-bold text-foreground mb-6">
                Eficiência vs Retrabalho
              </h3>
              
              <div className="space-y-6">
                {/* Efficiency Line */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-3">Taxa de Eficiência (%)</p>
                  <div className="flex items-end gap-2 h-32">
                    {monthlyData.map((data, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center">
                        <div className="relative w-full h-24 bg-gray-100 rounded-t-lg flex items-end justify-center overflow-hidden">
                          <div
                            className="w-full bg-gradient-to-t from-green-500 to-green-400 transition-all duration-300"
                            style={{ height: `${(data.efficiency / 100) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 text-center">
                          {data.month.substring(0, 3)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rework Data */}
                <div>
                  <p className="text-sm font-medium text-foreground mb-3">Retrabalho (unidades)</p>
                  <div className="flex items-end gap-2 h-20">
                    {monthlyData.map((data, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center">
                        <div className="relative w-full h-16 bg-gray-100 rounded-t-lg flex items-end justify-center overflow-hidden">
                          <div
                            className="w-full bg-gradient-to-t from-red-500 to-red-400 transition-all duration-300"
                            style={{ height: `${(data.rework / 12) * 100}%` }}
                          />
                        </div>
                        <p className="text-xs text-muted-foreground mt-2 text-center font-bold">
                          {data.rework}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-sm text-green-900">
                  <span className="font-bold">Melhoria:</span> Eficiência aumentou 7.5% e retrabalho reduziu 50% nos últimos 6 meses
                </p>
              </div>
            </div>
          </Card>

          {/* Component Shortage Alert Panel */}
          <Card className="bg-white border-l-4 border-l-red-500">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Package size={20} className="text-red-600" />
                <h3 className="text-lg font-bold text-foreground">
                  Faltas de Componentes
                </h3>
              </div>
              <div className="space-y-3">
                {componentShortages.map((shortage, idx) => (
                  <div key={idx} className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-red-800">
                          {shortage.component}
                        </p>
                        <p className="text-xs text-red-700 mt-1">
                          Faltam: <span className="font-bold">{shortage.missing} unidades</span>
                        </p>
                      </div>
                      <span className="bg-red-200 text-red-800 text-xs font-bold px-2 py-1 rounded">
                        {shortage.missing}
                      </span>
                    </div>
                    <p className="text-xs text-red-600 mt-2">
                      Ordens afetadas: {shortage.orders}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Priority Orders */}
        <Card className="bg-white">
          <div className="p-6">
            <h3 className="text-lg font-bold text-foreground mb-4">
              Ordens Prioritárias
            </h3>
            <div className="space-y-3">
              {[
                {
                  id: "ORD-001",
                  pv: "PV-2023-00123",
                  product: "Motor XYZ-2000",
                  status: "Montagem",
                  progress: 65,
                  statusColor: "bg-orange-500",
                },
                {
                  id: "ORD-002",
                  pv: "PV-2023-00124",
                  product: "Painel ABC-45",
                  status: "Documentação",
                  progress: 45,
                  statusColor: "bg-blue-500",
                },
                {
                  id: "ORD-003",
                  pv: "PV-2023-00125",
                  product: "Unidade Controle UC-100",
                  status: "Planejamento",
                  progress: 20,
                  statusColor: "bg-blue-400",
                },
              ].map((order) => (
                <div
                  key={order.id}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-foreground">{order.id}</p>
                      <p className="text-sm text-muted-foreground">{order.product}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium text-white ${order.statusColor}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-full ${order.statusColor} rounded-full transition-all`}
                        style={{ width: `${order.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">
                      {order.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
