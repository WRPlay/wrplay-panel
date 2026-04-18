import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user?.role === "admin") {
      setLocation("/panel");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-card flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <div className="w-24 h-24 bg-accent rounded-full flex items-center justify-center mx-auto mb-8">
          <span className="text-4xl font-bold text-accent-foreground">WR</span>
        </div>
        <h1 className="text-5xl font-bold text-foreground mb-4">WR Play</h1>
        <p className="text-xl text-muted-foreground mb-8">
          Painel de Controle para Reprodutor de IPTV
        </p>
        {isAuthenticated && user?.role === "admin" ? (
          <Button
            onClick={() => setLocation("/panel")}
            className="bg-accent hover:bg-accent/90 text-lg px-8 py-6"
          >
            Acessar Painel
          </Button>
        ) : (
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-accent hover:bg-accent/90 text-lg px-8 py-6"
          >
            Fazer Login
          </Button>
        )}
      </div>
    </div>
  );
}
