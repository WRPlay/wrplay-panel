import React, { useState } from "react";
import PanelLayout from "@/components/PanelLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Lock } from "lucide-react";
import { toast } from "sonner";

export default function PanelStreams() {
  const { data: devices } = trpc.device.list.useQuery();
  const { data: lists, refetch } = trpc.streamList.listByDevice.useQuery(
    { deviceId: devices?.[0]?.id || 0 },
    { enabled: !!devices?.[0]?.id }
  );
  const createList = trpc.streamList.create.useMutation();
  const deleteList = trpc.streamList.delete.useMutation();

  const [isOpen, setIsOpen] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState(devices?.[0]?.id || 0);
  const [formData, setFormData] = useState({
    listName: "",
    listUrl: "",
    password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createList.mutateAsync({
        deviceId: selectedDeviceId,
        listName: formData.listName,
        listUrl: formData.listUrl,
        password: formData.password || undefined,
      });
      toast.success("Lista criada com sucesso!");
      setFormData({ listName: "", listUrl: "", password: "" });
      setIsOpen(false);
      refetch();
    } catch (error) {
      toast.error("Erro ao criar lista");
    }
  };

  const handleDelete = async (listId: number) => {
    if (!confirm("Tem certeza que deseja deletar esta lista?")) return;
    try {
      await deleteList.mutateAsync({ listId });
      toast.success("Lista deletada com sucesso!");
      refetch();
    } catch (error) {
      toast.error("Erro ao deletar lista");
    }
  };

  return (
    <PanelLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">Listas de Streaming</h1>
            <p className="text-muted-foreground mt-2">Gerencie suas listas M3U8/HLS</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="bg-accent hover:bg-accent/90">
                <Plus size={20} className="mr-2" />
                Nova Lista
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Adicionar Nova Lista</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold">Dispositivo</label>
                  <select
                    value={selectedDeviceId}
                    onChange={(e) => setSelectedDeviceId(Number(e.target.value))}
                    className="w-full mt-2 px-3 py-2 bg-background border border-border rounded-lg"
                  >
                    {devices?.map((device) => (
                      <option key={device.id} value={device.id}>
                        {device.deviceName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold">Nome da Lista</label>
                  <Input
                    placeholder="Minha Lista"
                    value={formData.listName}
                    onChange={(e) => setFormData({ ...formData, listName: e.target.value })}
                    className="mt-2 bg-background border-border"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold">URL da Lista</label>
                  <Input
                    placeholder="https://exemplo.com/lista.m3u8"
                    value={formData.listUrl}
                    onChange={(e) => setFormData({ ...formData, listUrl: e.target.value })}
                    className="mt-2 bg-background border-border"
                    required
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold">Senha (opcional)</label>
                  <Input
                    type="password"
                    placeholder="Deixe em branco para sem proteção"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="mt-2 bg-background border-border"
                  />
                </div>
                <Button type="submit" className="w-full bg-accent hover:bg-accent/90">
                  Criar Lista
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Device Selector */}
        {devices && devices.length > 0 && (
          <div className="flex gap-2">
            {devices.map((device) => (
              <Button
                key={device.id}
                variant={selectedDeviceId === device.id ? "default" : "outline"}
                onClick={() => setSelectedDeviceId(device.id)}
                className={selectedDeviceId === device.id ? "bg-accent" : "border-border"}
              >
                {device.deviceName}
              </Button>
            ))}
          </div>
        )}

        {/* Lists */}
        <div className="space-y-4">
          {lists && lists.length > 0 ? (
            lists.map((list) => (
              <Card key={list.id} className="p-6 bg-card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-bold">{list.listName}</h3>
                      {list.isPasswordProtected && (
                        <Lock size={16} className="text-yellow-500" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2 break-all">{list.listUrl}</p>
                    {list.expiresAt && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Vencimento: {new Date(list.expiresAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}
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
                      onClick={() => handleDelete(list.id)}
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
              <p className="text-muted-foreground">Nenhuma lista cadastrada</p>
              <p className="text-sm text-muted-foreground mt-2">Clique em "Nova Lista" para começar</p>
            </Card>
          )}
        </div>
      </div>
    </PanelLayout>
  );
}
