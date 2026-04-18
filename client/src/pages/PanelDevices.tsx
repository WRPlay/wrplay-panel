import React, { useState } from "react";
import PanelLayout from "@/components/PanelLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Copy, Trash2, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function PanelDevices() {
  const { data: devices, refetch } = trpc.device.list.useQuery();
  const createDevice = trpc.device.create.useMutation();
  const deleteDevice = trpc.device.delete.useMutation();
  const updateDevice = trpc.device.update.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({ macAddress: "", deviceName: "" });
  const [editingId, setEditingId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createDevice.mutateAsync({
        macAddress: formData.macAddress,
        deviceName: formData.deviceName,
      });
      toast.success("Dispositivo criado com sucesso!");
      setFormData({ macAddress: "", deviceName: "" });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error("Erro ao criar dispositivo");
    }
  };

  const handleDelete = async (deviceId: number) => {
    if (!confirm("Tem certeza que deseja deletar este dispositivo?")) return;
    try {
      await deleteDevice.mutateAsync({ deviceId });
      toast.success("Dispositivo deletado com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar dispositivo");
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copiado para a área de transferência!");
  };

  return (
    <PanelLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Dispositivos</h1>
            <p className="text-muted-foreground mt-2">Gerencie seus dispositivos WR Play</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus size={20} className="mr-2" />
                Novo Dispositivo
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Dispositivo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold">MAC Address</label>
                  <Input
                    placeholder="AA:BB:CC:DD:EE:FF"
                    value={formData.macAddress}
                    onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                    className="mt-2 bg-background border-border"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold">Nome do Dispositivo</label>
                  <Input
                    placeholder="Meu TV"
                    value={formData.deviceName}
                    onChange={(e) => setFormData({ ...formData, deviceName: e.target.value })}
                    className="mt-2 bg-background border-border"
                    required
                  />
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
                  Criar Dispositivo
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Devices List */}
        <div className="space-y-4">
          {devices && devices.length > 0 ? (
            devices.map((device) => (
              <Card key={device.id} className="p-6 bg-card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold">{device.deviceName}</h3>
                    <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                      <p>MAC: {device.macAddress}</p>
                      <p>Chave: {device.accessKey}</p>
                      {device.expiresAt && (
                        <p>Vencimento: {new Date(device.expiresAt).toLocaleDateString("pt-BR")}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copyToClipboard(device.accessKey)}
                      className="border-border"
                    >
                      <Copy size={16} />
                    </Button>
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
                      onClick={() => handleDelete(device.id)}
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
              <p className="text-muted-foreground">Nenhum dispositivo cadastrado</p>
              <p className="text-sm text-muted-foreground mt-2">Clique em "Novo Dispositivo" para começar</p>
            </Card>
          )}
        </div>
      </div>
    </PanelLayout>
  );
}
