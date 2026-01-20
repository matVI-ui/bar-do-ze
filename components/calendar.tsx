"use client";

import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Sun, Moon, User } from "lucide-react";
import { motion } from "framer-motion";

interface Employee {
  id: string;
  name: string;
  shift: string;
}

interface DayOff {
  id: string;
  date: string;
  period: string;
  employeeId: string;
  employee: Employee;
}

interface CalendarProps {
  isAdmin?: boolean;
  onAddDayOff?: (date: Date, period: string) => void;
}

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function Calendar({ isAdmin = false, onAddDayOff }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState<Date | null>(null);
  const [daysOff, setDaysOff] = useState<DayOff[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  useEffect(() => {
    if (currentDate) {
      fetchDaysOff();
    }
  }, [currentDate]);

  const fetchDaysOff = async () => {
    if (!currentDate) return;
    
    try {
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 2, 0);
      
      const response = await fetch(
        `/api/days-off?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
      );
      const data = await response.json();
      setDaysOff(data ?? []);
    } catch (error) {
      console.error("Erro ao buscar folgas:", error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const getDaysOffForDate = (date: Date) => {
    const dateStr = date.toISOString().split("T")[0];
    return (daysOff ?? []).filter((d) => {
      const dDate = new Date(d?.date ?? "").toISOString().split("T")[0];
      return dDate === dateStr;
    });
  };

  const isToday = (date: Date) => {
    if (!currentDate) return false;
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const renderMonth = (monthOffset: number) => {
    if (!currentDate) return null;
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth() + monthOffset;
    const adjustedDate = new Date(year, month, 1);
    const adjustedYear = adjustedDate.getFullYear();
    const adjustedMonth = adjustedDate.getMonth();
    
    const daysInMonth = getDaysInMonth(adjustedYear, adjustedMonth);
    const firstDay = getFirstDayOfMonth(adjustedYear, adjustedMonth);
    const days = [];

    // Empty cells for days before the first day
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-1" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(adjustedYear, adjustedMonth, day);
      const dayDaysOff = getDaysOffForDate(date);
      const morningOff = dayDaysOff.filter((d) => d?.period === "morning");
      const nightOff = dayDaysOff.filter((d) => d?.period === "night");
      const today = isToday(date);

      days.push(
        <motion.div
          key={day}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: day * 0.01 }}
          className={`min-h-[80px] sm:min-h-[100px] p-1 sm:p-2 rounded-lg border transition-all ${
            today
              ? "border-amber-500 bg-amber-500/10"
              : "border-amber-900/30 bg-amber-950/30 hover:bg-amber-950/50"
          }`}
        >
          <div className={`text-sm font-semibold mb-1 ${today ? "text-amber-400" : "text-amber-200"}`}>
            {day}
          </div>
          <div className="space-y-1">
            {morningOff?.length > 0 && (
              <div className="space-y-0.5">
                {morningOff.map((d) => (
                  <div
                    key={d?.id}
                    className="flex items-center gap-1 text-xs bg-yellow-500/20 text-yellow-300 px-1 py-0.5 rounded truncate"
                    title={`${d?.employee?.name ?? "Funcionário"} - Manhã`}
                  >
                    <Sun className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{d?.employee?.name ?? "Funcionário"}</span>
                  </div>
                ))}
              </div>
            )}
            {nightOff?.length > 0 && (
              <div className="space-y-0.5">
                {nightOff.map((d) => (
                  <div
                    key={d?.id}
                    className="flex items-center gap-1 text-xs bg-indigo-500/20 text-indigo-300 px-1 py-0.5 rounded truncate"
                    title={`${d?.employee?.name ?? "Funcionário"} - Noite`}
                  >
                    <Moon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{d?.employee?.name ?? "Funcionário"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          {isAdmin && (
            <div className="flex gap-1 mt-1">
              <button
                onClick={() => onAddDayOff?.(date, "morning")}
                className="flex-1 p-1 rounded bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 transition-colors"
                title="Adicionar folga manhã"
              >
                <Sun className="w-3 h-3 mx-auto" />
              </button>
              <button
                onClick={() => onAddDayOff?.(date, "night")}
                className="flex-1 p-1 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 transition-colors"
                title="Adicionar folga noite"
              >
                <Moon className="w-3 h-3 mx-auto" />
              </button>
            </div>
          )}
        </motion.div>
      );
    }

    return (
      <div className="bg-gradient-to-br from-amber-950/50 to-amber-900/30 rounded-xl p-4 border border-amber-800/30">
        <h3 className="text-xl font-bold text-amber-100 mb-4 text-center">
          {MONTHS[adjustedMonth]} {adjustedYear}
        </h3>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {WEEKDAYS.map((day) => (
            <div key={day} className="text-center text-xs font-semibold text-amber-400 py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {days}
        </div>
      </div>
    );
  };

  if (!currentDate) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap justify-center gap-4 bg-amber-950/30 rounded-lg p-4 border border-amber-800/30">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-yellow-400" />
          <span className="text-sm text-amber-200">Folga Manhã</span>
        </div>
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-indigo-400" />
          <span className="text-sm text-amber-200">Folga Noite</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-amber-500"></div>
          <span className="text-sm text-amber-200">Hoje</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 transition-all"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Mês Anterior</span>
        </button>
        <button
          onClick={() => setCurrentDate(new Date())}
          className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-amber-950 font-semibold transition-all"
        >
          Hoje
        </button>
        <button
          onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 transition-all"
        >
          <span className="hidden sm:inline">Próximo Mês</span>
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Calendars */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {renderMonth(0)}
        {renderMonth(1)}
      </div>
    </div>
  );
}
