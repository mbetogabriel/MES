import React from "react";
import { useApp } from "@/context/AppContext";
import {
  LayoutDashboard,
  Settings,
  Users,
  Wrench,
  TestTubes,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { currentPage, setCurrentPage } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard,
      description: "Visão geral de produção",
    },
    {
      id: "gestor",
      label: "Gestor",
      icon: Settings,
      description: "Gerenciar checklists",
    },
    {
      id: "pcp",
      label: "PCP/Admin",
      icon: Users,
      description: "Controle de ordens",
    },
    {
      id: "montador",
      label: "Montador",
      icon: Wrench,
      description: "Interface operacional",
    },
    {
      id: "testador",
      label: "Testador",
      icon: TestTubes,
      description: "Testes de qualidade",
    },
  ];

  const handleNavigate = (pageId: "dashboard" | "gestor" | "pcp" | "montador" | "testador") => {
    setCurrentPage(pageId);
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-40 transition-all duration-300 ease-in-out ${
          sidebarOpen ? "w-64" : "w-0"
        } bg-sidebar border-r border-sidebar-border overflow-hidden lg:w-64 lg:relative lg:translate-x-0`}
      >
        <div className="flex flex-col h-full p-4 space-y-8">
          {/* Logo */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">M</span>
              </div>
              <div>
                <h1 className="text-sidebar-foreground font-bold text-sm">MES</h1>
                <p className="text-sidebar-foreground/60 text-xs">Industrial</p>
              </div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 space-y-2">
            {menuItems.map((item) => {
              const isActive = currentPage === item.id;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id as any)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all duration-200 flex items-center gap-3 ${
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-md"
                      : "text-sidebar-foreground hover:bg-sidebar-accent"
                  }`}
                >
                  <Icon size={20} />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.label}</p>
                    <p className="text-xs opacity-75 hidden sm:block">{item.description}</p>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Footer Info */}
          <div className="border-t border-sidebar-border pt-4">
            <div className="bg-sidebar-accent rounded-lg p-3 text-center">
              <p className="text-sidebar-foreground text-sm font-medium">Sistema MES</p>
              <p className="text-sidebar-foreground/60 text-xs">v1.0.0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-card border-b border-border px-4 sm:px-6 py-4 flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-secondary rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="text-lg sm:text-xl font-bold text-foreground">
              {menuItems.find((item) => item.id === currentPage)?.label}
            </h2>
          </div>

          {/* User Profile Placeholder */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
              O
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="animate-fade-in">{children}</div>
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
        />
      )}
    </div>
  );
};
