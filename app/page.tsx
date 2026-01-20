import HeaderWrapper from "@/components/header-wrapper";
import CalendarSection from "@/components/calendar-section";
import { Beer, Users } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-950 via-amber-900/50 to-amber-950">
      <HeaderWrapper />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-4 bg-amber-500/10 rounded-full mb-4">
            <Beer className="w-12 h-12 text-amber-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-amber-100 mb-2">
            Bar do Zé
          </h1>
          <p className="text-amber-300/80 text-lg">
            Calendário de Folgas da Equipe
          </p>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 rounded-xl p-6 border border-yellow-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-yellow-500/20 rounded-lg">
                <Users className="w-5 h-5 text-yellow-400" />
              </div>
              <h3 className="text-lg font-semibold text-yellow-100">Equipe da Manhã</h3>
            </div>
            <p className="text-yellow-300/70 text-sm">
              Folgas marcadas em amarelo no calendário
            </p>
          </div>
          <div className="bg-gradient-to-br from-indigo-500/10 to-indigo-600/5 rounded-xl p-6 border border-indigo-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-indigo-500/20 rounded-lg">
                <Users className="w-5 h-5 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-indigo-100">Equipe da Noite</h3>
            </div>
            <p className="text-indigo-300/70 text-sm">
              Folgas marcadas em azul no calendário
            </p>
          </div>
        </div>

        {/* Calendar */}
        <CalendarSection />
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-amber-800/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-amber-500/60 text-sm">
            © 2026 Bar do Zé - Gerenciamento de Folgas
          </p>
        </div>
      </footer>
    </div>
  );
}
