import React, { useState } from "react";
import PanelLayout from "@/components/PanelLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function PanelCustomization() {
  const { data: devices } = trpc.device.list.useQuery();
  const { data: customizations, refetch } = trpc.customization.list.useQuery();
  const createCustomization = trpc.customization.create.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    logoUrl: "",
    backgroundUrl: "",
    primaryColor: "#FF0000",
    secondaryColor: "#1a1a1a",
    accentColor: "#E50914",
    isGlobal: true,
    deviceId: 0,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createCustomization.mutateAsync({
        logoUrl: formData.logoUrl || undefined,
        backgroundUrl: formData.backgroundUrl || undefined,
        primaryColor: formData.primaryColor,
        secondaryColor: formData.secondaryColor,
        accentColor: formData.accentColor,
        isGlobal: formData.isGlobal,
        deviceId: !formData.isGlobal ? formData.deviceId : undefined,
      });
      toast.success("Personalização criada com sucesso!");
      setFormData({
        logoUrl: "",
        backgroundUrl: "",
        primaryColor: "#FF0000",
        secondaryColor: "#1a1a1a",
        accentColor: "#E50914",
        isGlobal: true,
        deviceId: 0,
      });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error("Erro ao criar personalização");
    }
  };

  return (
    <PanelLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Personalização Visual</h1>
            <p className="text-muted-foreground mt-2">Customize a aparência do seu app WR Play</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus size={20} className="mr-2" />
                Nova Personalização
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Adicionar Personalização Visual</DialogTitle>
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
                  <label className="text-sm font-semibold">URL da Logo</label>
                  <Input
                    type="url"
                    placeholder="https://exemplo.com/logo.png"
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                    className="mt-2 bg-background border-border"
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold">URL do Fundo</label>
                  <Input
                    type="url"
                    placeholder="https://exemplo.com/background.jpg"
                    value={formData.backgroundUrl}
                    onChange={(e) => setFormData({ ...formData, backgroundUrl: e.target.value })}
                    className="mt-2 bg-background border-border"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-semibold">Cor Primária</label>
                    <div className="flex gap-2 mt-2">
                      <input
                        type="color"
                        value={formData.primaryColor}
                        onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                        className="w-12 h-10 rounded cursor-pointer border border-border"
                      />
                      <Input
                        value={formData.primaryColor}
                        onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                        className="flex-1 bg-background border-border"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold">Cor Secundária</label>
                    <div className="flex gap-2 mt-2">
                      <input
                        type="color"
                        value={formData.secondaryColor}
                        onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                        className="w-12 h-10 rounded cursor-pointer border border-border"
                      />
                      <Input
                        value={formData.secondaryColor}
                        onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
                        className="flex-1 bg-background border-border"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-semibold">Cor de Destaque</label>
                    <div className="flex gap-2 mt-2">
                      <input
                        type="color"
                        value={formData.accentColor}
                        onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                        className="w-12 h-10 rounded cursor-pointer border border-border"
                      />
                      <Input
                        value={formData.accentColor}
                        onChange={(e) => setFormData({ ...formData, accentColor: e.target.value })}
                        className="flex-1 bg-background border-border"
                      />
                    </div>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
                  Criar Personalização
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Customizations */}
        <div className="space-y-4">
          {customizations && customizations.length > 0 ? (
            customizations.map((custom) => (
              <Card key={custom.id} className="p-6 bg-card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">
                        {custom.isGlobal ? "Personalização Global" : "Personalização Individual"}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        custom.isGlobal
                          ? "bg-blue-500/20 text-blue-400"
                          : "bg-purple-500/20 text-purple-400"
                      }`}>
                        {custom.isGlobal ? "GLOBAL" : "INDIVIDUAL"}
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: custom.primaryColor || "#FF0000" }}
                        />
                        <span className="text-sm text-muted-foreground">Primária</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: custom.secondaryColor || "#1a1a1a" }}
                        />
                        <span className="text-sm text-muted-foreground">Secundária</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded"
                          style={{ backgroundColor: custom.accentColor || "#E50914" }}
                        />
                        <span className="text-sm text-muted-foreground">Destaque</span>
                      </div>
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
              <p className="text-muted-foreground">Nenhuma personalização criada</p>
              <p className="text-sm text-muted-foreground mt-2">Clique em "Nova Personalização" para começar</p>
            </Card>
          )}
        </div>
      </div>
    </PanelLayout>
  );
}
