"use client";

import { useState, useEffect } from "react";
import HeaderWrapper from "@/components/header-wrapper";
import {
  Users,
  Calendar,
  Plus,
  Edit,
  Trash2,
  Sun,
  Moon,
  X,
  Save,
  AlertCircle,
  CheckCircle,
  User,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";

const AdminCalendar = dynamic(() => import("@/components/calendar"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
    </div>
  ),
});

interface Employee {
  id: string;
  name: string;
  shift: string;
  active: boolean;
}

interface DayOff {
  id: string;
  date: string;
  period: string;
  employeeId: string;
  employee: Employee;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"calendar" | "employees" | "daysoff">("calendar");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [daysOff, setDaysOff] = useState<DayOff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showDayOffModal, setShowDayOffModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [editingDayOff, setEditingDayOff] = useState<DayOff | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Form states
  const [employeeName, setEmployeeName] = useState("");
  const [employeeShift, setEmployeeShift] = useState<string>("morning");
  const [dayOffEmployeeId, setDayOffEmployeeId] = useState("");
  const [dayOffDate, setDayOffDate] = useState("");
  const [dayOffPeriod, setDayOffPeriod] = useState<string>("morning");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchData = async () => {
    try {
      const [empRes, daysRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/days-off"),
      ]);
      const empData = await empRes.json();
      const daysData = await daysRes.json();
      setEmployees(empData ?? []);
      setDaysOff(daysData ?? []);
    } catch (error) {
      console.error("Erro ao buscar dados:", error);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
  };

  // Employee handlers
  const handleSaveEmployee = async () => {
    if (!employeeName.trim()) {
      showMessage("error", "Nome é obrigatório");
      return;
    }

    try {
      if (editingEmployee) {
        const res = await fetch(`/api/employees/${editingEmployee.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: employeeName, shift: employeeShift }),
        });
        if (res.ok) {
          showMessage("success", "Funcionário atualizado!");
        } else {
          const data = await res.json();
          showMessage("error", data?.error ?? "Erro ao atualizar");
        }
      } else {
        const res = await fetch("/api/employees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: employeeName, shift: employeeShift }),
        });
        if (res.ok) {
          showMessage("success", "Funcionário adicionado!");
        } else {
          const data = await res.json();
          showMessage("error", data?.error ?? "Erro ao adicionar");
        }
      }
      await fetchData();
      closeEmployeeModal();
    } catch (error) {
      showMessage("error", "Erro ao salvar funcionário");
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover este funcionário?")) return;

    try {
      const res = await fetch(`/api/employees/${id}`, { method: "DELETE" });
      if (res.ok) {
        showMessage("success", "Funcionário removido!");
        await fetchData();
      } else {
        showMessage("error", "Erro ao remover funcionário");
      }
    } catch (error) {
      showMessage("error", "Erro ao remover funcionário");
    }
  };

  const openEmployeeModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setEmployeeName(employee.name);
      setEmployeeShift(employee.shift);
    } else {
      setEditingEmployee(null);
      setEmployeeName("");
      setEmployeeShift("morning");
    }
    setShowEmployeeModal(true);
  };

  const closeEmployeeModal = () => {
    setShowEmployeeModal(false);
    setEditingEmployee(null);
    setEmployeeName("");
    setEmployeeShift("morning");
  };

  // Day off handlers
  const handleSaveDayOff = async () => {
    if (!dayOffEmployeeId || !dayOffDate) {
      showMessage("error", "Selecione funcionário e data");
      return;
    }

    try {
      if (editingDayOff) {
        const res = await fetch(`/api/days-off/${editingDayOff.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: dayOffEmployeeId,
            date: dayOffDate,
            period: dayOffPeriod,
          }),
        });
        if (res.ok) {
          showMessage("success", "Folga atualizada!");
        } else {
          const data = await res.json();
          showMessage("error", data?.error ?? "Erro ao atualizar");
        }
      } else {
        const res = await fetch("/api/days-off", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            employeeId: dayOffEmployeeId,
            date: dayOffDate,
            period: dayOffPeriod,
          }),
        });
        if (res.ok) {
          showMessage("success", "Folga adicionada!");
        } else {
          const data = await res.json();
          showMessage("error", data?.error ?? "Erro ao adicionar");
        }
      }
      await fetchData();
      closeDayOffModal();
    } catch (error) {
      showMessage("error", "Erro ao salvar folga");
    }
  };

  const handleDeleteDayOff = async (id: string) => {
    if (!confirm("Tem certeza que deseja remover esta folga?")) return;

    try {
      const res = await fetch(`/api/days-off/${id}`, { method: "DELETE" });
      if (res.ok) {
        showMessage("success", "Folga removida!");
        await fetchData();
      } else {
        showMessage("error", "Erro ao remover folga");
      }
    } catch (error) {
      showMessage("error", "Erro ao remover folga");
    }
  };

  const openDayOffModal = (dayOff?: DayOff, date?: Date, period?: string) => {
    if (dayOff) {
      setEditingDayOff(dayOff);
      setDayOffEmployeeId(dayOff.employeeId);
      setDayOffDate(new Date(dayOff.date).toISOString().split("T")[0]);
      setDayOffPeriod(dayOff.period);
    } else {
      setEditingDayOff(null);
      setDayOffEmployeeId("");
      setDayOffDate(date ? date.toISOString().split("T")[0] : "");
      setDayOffPeriod(period || "morning");
    }
    setShowDayOffModal(true);
  };

  const closeDayOffModal = () => {
    setShowDayOffModal(false);
    setEditingDayOff(null);
    setDayOffEmployeeId("");
    setDayOffDate("");
    setDayOffPeriod("morning");
  };

  const handleAddDayOffFromCalendar = (date: Date, period: string) => {
    openDayOffModal(undefined, date, period);
  };

  const morningEmployees = (employees ?? []).filter((e) => e?.shift === "morning");
  const nightEmployees = (employees ?? []).filter((e) => e?.shift === "night");

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-950 via-amber-900/50 to-amber-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-950 via-amber-900/50 to-amber-950">
      <HeaderWrapper />

      {/* Message Toast */}
      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-20 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg ${
              message.type === "success"
                ? "bg-green-500/90 text-green-950"
                : "bg-red-500/90 text-red-950"
            }`}
          >
            {message.type === "success" ? (
              <CheckCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{message.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-amber-100 mb-2">Painel Administrativo</h1>
          <p className="text-amber-300/70">Gerencie funcionários e folgas</p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === "calendar"
                ? "bg-amber-500 text-amber-950"
                : "bg-amber-500/20 text-amber-100 hover:bg-amber-500/30"
            }`}
          >
            <Calendar className="w-5 h-5" />
            Calendário
          </button>
          <button
            onClick={() => setActiveTab("employees")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === "employees"
                ? "bg-amber-500 text-amber-950"
                : "bg-amber-500/20 text-amber-100 hover:bg-amber-500/30"
            }`}
          >
            <Users className="w-5 h-5" />
            Funcionários ({employees?.length ?? 0})
          </button>
          <button
            onClick={() => setActiveTab("daysoff")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === "daysoff"
                ? "bg-amber-500 text-amber-950"
                : "bg-amber-500/20 text-amber-100 hover:bg-amber-500/30"
            }`}
          >
            <Sun className="w-5 h-5" />
            Folgas ({daysOff?.length ?? 0})
          </button>
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {activeTab === "calendar" && (
            <motion.div
              key="calendar"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="bg-amber-950/30 rounded-xl p-4 border border-amber-800/30 mb-4">
                <p className="text-amber-200 text-sm">
                  Clique nos ícones de sol (manhã) ou lua (noite) em qualquer dia para adicionar uma folga rápida.
                </p>
              </div>
              <AdminCalendar isAdmin onAddDayOff={handleAddDayOffFromCalendar} />
            </motion.div>
          )}

          {activeTab === "employees" && (
            <motion.div
              key="employees"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => openEmployeeModal()}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold rounded-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Adicionar Funcionário
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Morning Team */}
                <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-xl p-6 border border-yellow-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-yellow-500/20 rounded-lg">
                      <Sun className="w-6 h-6 text-yellow-400" />
                    </div>
                    <h3 className="text-xl font-bold text-yellow-100">Equipe da Manhã</h3>
                    <span className="ml-auto bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded text-sm">
                      {morningEmployees?.length ?? 0} funcionários
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(morningEmployees ?? []).map((emp) => (
                      <div
                        key={emp?.id}
                        className="flex items-center justify-between p-3 bg-yellow-500/5 rounded-lg border border-yellow-500/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-yellow-500/10 rounded-full">
                            <User className="w-4 h-4 text-yellow-400" />
                          </div>
                          <span className="text-yellow-100 font-medium">{emp?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEmployeeModal(emp)}
                            className="p-2 hover:bg-yellow-500/20 rounded-lg text-yellow-400 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(emp?.id)}
                            className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {morningEmployees?.length === 0 && (
                      <p className="text-yellow-300/50 text-center py-4">Nenhum funcionário na equipe da manhã</p>
                    )}
                  </div>
                </div>

                {/* Night Team */}
                <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 rounded-xl p-6 border border-indigo-500/20">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-500/20 rounded-lg">
                      <Moon className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h3 className="text-xl font-bold text-indigo-100">Equipe da Noite</h3>
                    <span className="ml-auto bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded text-sm">
                      {nightEmployees?.length ?? 0} funcionários
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(nightEmployees ?? []).map((emp) => (
                      <div
                        key={emp?.id}
                        className="flex items-center justify-between p-3 bg-indigo-500/5 rounded-lg border border-indigo-500/10"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-indigo-500/10 rounded-full">
                            <User className="w-4 h-4 text-indigo-400" />
                          </div>
                          <span className="text-indigo-100 font-medium">{emp?.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEmployeeModal(emp)}
                            className="p-2 hover:bg-indigo-500/20 rounded-lg text-indigo-400 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteEmployee(emp?.id)}
                            className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {nightEmployees?.length === 0 && (
                      <p className="text-indigo-300/50 text-center py-4">Nenhum funcionário na equipe da noite</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "daysoff" && (
            <motion.div
              key="daysoff"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <div className="flex justify-end mb-4">
                <button
                  onClick={() => openDayOffModal()}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold rounded-lg transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Adicionar Folga
                </button>
              </div>

              <div className="bg-gradient-to-br from-amber-950/50 to-amber-900/30 rounded-xl border border-amber-800/30 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-amber-500/10">
                        <th className="text-left px-4 py-3 text-amber-200 font-semibold">Funcionário</th>
                        <th className="text-left px-4 py-3 text-amber-200 font-semibold">Data</th>
                        <th className="text-left px-4 py-3 text-amber-200 font-semibold">Período</th>
                        <th className="text-right px-4 py-3 text-amber-200 font-semibold">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(daysOff ?? []).map((dayOff) => (
                        <tr key={dayOff?.id} className="border-t border-amber-800/20 hover:bg-amber-500/5">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded-full ${
                                dayOff?.employee?.shift === "morning"
                                  ? "bg-yellow-500/20"
                                  : "bg-indigo-500/20"
                              }`}>
                                <User className={`w-3 h-3 ${
                                  dayOff?.employee?.shift === "morning"
                                    ? "text-yellow-400"
                                    : "text-indigo-400"
                                }`} />
                              </div>
                              <span className="text-amber-100">{dayOff?.employee?.name ?? "--"}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-amber-200">
                            {dayOff?.date ? new Date(dayOff.date).toLocaleDateString("pt-BR") : "--"}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-sm ${
                              dayOff?.period === "morning"
                                ? "bg-yellow-500/20 text-yellow-300"
                                : "bg-indigo-500/20 text-indigo-300"
                            }`}>
                              {dayOff?.period === "morning" ? (
                                <><Sun className="w-3 h-3" /> Manhã</>
                              ) : (
                                <><Moon className="w-3 h-3" /> Noite</>
                              )}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openDayOffModal(dayOff)}
                                className="p-2 hover:bg-amber-500/20 rounded-lg text-amber-400 transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteDayOff(dayOff?.id)}
                                className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {daysOff?.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-amber-300/50">
                            Nenhuma folga cadastrada
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Employee Modal */}
      <AnimatePresence>
        {showEmployeeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={closeEmployeeModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-gradient-to-br from-amber-950 to-amber-900 rounded-xl border border-amber-800/50 p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-amber-100">
                  {editingEmployee ? "Editar Funcionário" : "Novo Funcionário"}
                </h2>
                <button
                  onClick={closeEmployeeModal}
                  className="p-2 hover:bg-amber-500/20 rounded-lg text-amber-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">Nome</label>
                  <input
                    type="text"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    className="w-full px-4 py-3 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 placeholder-amber-500/50 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    placeholder="Nome do funcionário"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">Turno</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setEmployeeShift("morning")}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        employeeShift === "morning"
                          ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-300"
                          : "bg-amber-950/30 border-amber-700/30 text-amber-300 hover:bg-amber-950/50"
                      }`}
                    >
                      <Sun className="w-5 h-5" />
                      Manhã
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmployeeShift("night")}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        employeeShift === "night"
                          ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                          : "bg-amber-950/30 border-amber-700/30 text-amber-300 hover:bg-amber-950/50"
                      }`}
                    >
                      <Moon className="w-5 h-5" />
                      Noite
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeEmployeeModal}
                  className="flex-1 px-4 py-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 rounded-lg font-medium transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveEmployee}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold rounded-lg transition-all"
                >
                  <Save className="w-5 h-5" />
                  Salvar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Day Off Modal */}
      <AnimatePresence>
        {showDayOffModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
            onClick={closeDayOffModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-gradient-to-br from-amber-950 to-amber-900 rounded-xl border border-amber-800/50 p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-amber-100">
                  {editingDayOff ? "Editar Folga" : "Nova Folga"}
                </h2>
                <button
                  onClick={closeDayOffModal}
                  className="p-2 hover:bg-amber-500/20 rounded-lg text-amber-400 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">Funcionário</label>
                  <select
                    value={dayOffEmployeeId}
                    onChange={(e) => setDayOffEmployeeId(e.target.value)}
                    className="w-full px-4 py-3 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  >
                    <option value="">Selecione um funcionário</option>
                    <optgroup label="Equipe da Manhã">
                      {morningEmployees.map((emp) => (
                        <option key={emp?.id} value={emp?.id}>
                          {emp?.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Equipe da Noite">
                      {nightEmployees.map((emp) => (
                        <option key={emp?.id} value={emp?.id}>
                          {emp?.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">Data</label>
                  <input
                    type="date"
                    value={dayOffDate}
                    onChange={(e) => setDayOffDate(e.target.value)}
                    className="w-full px-4 py-3 bg-amber-950/50 border border-amber-700/50 rounded-lg text-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-amber-200 mb-2">Período</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setDayOffPeriod("morning")}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        dayOffPeriod === "morning"
                          ? "bg-yellow-500/20 border-yellow-500/50 text-yellow-300"
                          : "bg-amber-950/30 border-amber-700/30 text-amber-300 hover:bg-amber-950/50"
                      }`}
                    >
                      <Sun className="w-5 h-5" />
                      Manhã
                    </button>
                    <button
                      type="button"
                      onClick={() => setDayOffPeriod("night")}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border transition-all ${
                        dayOffPeriod === "night"
                          ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300"
                          : "bg-amber-950/30 border-amber-700/30 text-amber-300 hover:bg-amber-950/50"
                      }`}
                    >
                      <Moon className="w-5 h-5" />
                      Noite
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={closeDayOffModal}
                  className="flex-1 px-4 py-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 rounded-lg font-medium transition-all"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSaveDayOff}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold rounded-lg transition-all"
                >
                  <Save className="w-5 h-5" />
                  Salvar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
