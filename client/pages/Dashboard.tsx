import React, { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Clock, AlertCircle } from "lucide-react";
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

  const [elapsedTime, setElapsedTime] = useState(0);

  // Production timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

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

        {/* Production Timer */}
        <Card className="mb-8 bg-gradient-to-r from-blue-600 to-blue-700 border-0 text-white">
          <div className="p-6">
            <div className="flex items-center gap-3 mb-2">
              <Clock size={24} />
              <h3 className="text-lg font-semibold">Tempo de Produção</h3>
            </div>
            <div className="text-4xl font-bold font-mono">
              {formatTime(elapsedTime)}
            </div>
            <p className="text-blue-100 mt-2">Iniciado às 08:00 de hoje</p>
          </div>
        </Card>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <Card
              key={index}
              className={`bg-gradient-to-br ${metric.bgGradient} border-2 border-white hover:shadow-lg transition-all duration-300 overflow-hidden group`}
            >
              <div className="p-6 relative overflow-hidden">
                {/* Animated background */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${metric.bgGradient} opacity-0 group-hover:opacity-50 transition-opacity duration-300 -z-10`}
                />

                {/* Status indicator */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground mb-2">
                      {metric.label}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className={`text-4xl font-bold ${metric.textColor}`}>
                        {metric.value.toFixed(metric.unit === "%" ? 1 : 0)}
                      </span>
                      <span className="text-lg text-muted-foreground font-medium">
                        {metric.unit}
                      </span>
                    </div>
                  </div>

                  {/* Status badge */}
                  <div
                    className={`w-3 h-3 rounded-full ${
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

                {/* Trend indicator */}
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

        {/* Priority Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Summary */}
          <Card className="lg:col-span-2 bg-white">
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

          {/* Alert Panel */}
          <Card className="bg-white border-l-4 border-l-yellow-500">
            <div className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={20} className="text-yellow-600" />
                <h3 className="text-lg font-bold text-foreground">
                  Alertas Importantes
                </h3>
              </div>
              <div className="space-y-3">
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-sm font-medium text-yellow-800">
                    2 ordens atrasadas
                  </p>
                  <p className="text-xs text-yellow-700 mt-1">
                    Verificar prioridade
                  </p>
                </div>
                <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="text-sm font-medium text-orange-800">
                    5 testes pendentes
                  </p>
                  <p className="text-xs text-orange-700 mt-1">
                    Testador não disponível
                  </p>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm font-medium text-blue-800">
                    1 montador ocioso
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Alocar para nova ordem
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
