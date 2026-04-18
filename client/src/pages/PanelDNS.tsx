import React, { useState } from "react";
import PanelLayout from "@/components/PanelLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function PanelDNS() {
  const { data: devices } = trpc.device.list.useQuery();
  const { data: dnsConfigs, refetch } = trpc.dns.list.useQuery();
  const createDns = trpc.dns.create.useMutation();
  const updateDns = trpc.dns.update.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    primaryDns: "",
    secondaryDns: "",
    isGlobal: true,
    deviceId: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDns.mutateAsync({
        primaryDns: formData.primaryDns,
        secondaryDns: formData.secondaryDns || undefined,
        isGlobal: formData.isGlobal,
        deviceId: !formData.isGlobal ? formData.deviceId : undefined,
      });
      toast.success("Configuração DNS criada com sucesso!");
      setFormData({ primaryDns: "", secondaryDns: "", isGlobal: true, deviceId: 0 });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error("Erro ao criar configuração DNS");
    }
  };

  return (
    <PanelLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Configuração de DNS</h1>
            <p className="text-muted-foreground mt-2">Gerencie DNS em massa ou por dispositivo</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus size={20} className="mr-2" />
                Nova Configuração
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Adicionar Configuração DNS</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={formData.isGlobal}
                      onChange={() => setFormData({ ...formData, isGlobal: true })}
                      className="w-4 h-4"
                    />
                    <span>Em Massa (Todos)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!formData.isGlobal}
                      onChange={() => setFormData({ ...formData, isGlobal: false })}
                      className="w-4 h-4"
                    />
                    <span>Por Dispositivo</span>
                  </label>
                </div>

                {!formData.isGlobal && (
                  <div>
                    <label className="text-sm font-semibold">Dispositivo</label>
                    <select
                      value={formData.deviceId}
                      onChange={(e) => setFormData({ ...formData, deviceId: Number(e.target.value) })}
                      className="w-full mt-2 px-3 py-2 bg-background border border-border rounded-lg"
                    >
                      <option value={0}>Selecione um dispositivo</option>
                      {devices?.map((device) => (
                        <option key={device.id} value={device.id}>
                          {device.deviceName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="text-sm font-semibold">DNS Primário</label>
                  <Input
                    placeholder="8.8.8.8"
                    value={formData.primaryDns}
                    onChange={(e) => setFormData({ ...formData, primaryDns: e.target.value })}
                    className="mt-2 bg-background border-border"
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">DNS Secundário (opcional)</label>
                  <Input
                    placeholder="8.8.4.4"
                    value={formData.secondaryDns}
                    onChange={(e) => setFormData({ ...formData, secondaryDns: e.target.value })}
                    className="mt-2 bg-background border-border"
                  />
                </div>

                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
                  Criar Configuração
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* DNS Configs */}
        <div className="space-y-4">
          {dnsConfigs && dnsConfigs.length > 0 ? (
            dnsConfigs.map((config) => (
              <Card key={config.id} className="p-6 bg-card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">
                        {config.isGlobal ? "Configuração Global" : "Configuração por Dispositivo"}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        config.isGlobal
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-purple-500/20 text-purple-400"
                      }`}>
                        {config.isGlobal ? "GLOBAL" : "INDIVIDUAL"}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                      <p>DNS Primário: <span className="text-foreground font-semibold">{config.primaryDns}</span></p>
                      {config.secondaryDns && (
                        <p>DNS Secundário: <span className="text-foreground font-semibold">{config.secondaryDns}</span></p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-border"
                    >
                      <Edit2 size={16} />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-border hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-12 bg-card text-center">
              <p className="text-muted-foreground">Nenhuma configuração DNS</p>
              <p className="text-sm text-muted-foreground mt-2">Clique em "Nova Configuração" para começar</p>
            </Card>
          )}
        </div>
      </div>
    </PanelLayout>
  );
}
