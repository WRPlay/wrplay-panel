import React from "react";
import PanelLayout from "@/components/PanelLayout";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Monitor, Radio, Wifi, Palette } from "lucide-react";

export default function PanelDashboard() {
  const { data: devices, isLoading: devicesLoading } = trpc.device.list.useQuery();
  const { data: dnsConfigs, isLoading: dnsLoading } = trpc.dns.list.useQuery();
  const { data: customizations, isLoading: customLoading } = trpc.customization.list.useQuery();

  const stats = [
    {
      label: "Dispositivos Ativos",
      value: devices?.filter((d) => d.isActive).length || 0,
      icon: Monitor,
      color: "from-red-500 to-red-600",
    },
    {
      label: "Configurações DNS",
      value: dnsConfigs?.length || 0,
      icon: Wifi,
      color: "from-orange-500 to-orange-600",
    },
    {
      label: "Personalizações",
      value: customizations?.length || 0,
      icon: Palette,
      color: "from-pink-500 to-pink-600",
    },
  ];

  return (
    <PanelLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-2">Bem-vindo ao painel de controle do WR Play</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="p-6 bg-card hover:shadow-lg transition-shadow">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">{stat.label}</p>
                    <p className="text-3xl font-bold mt-2">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                    <Icon size={24} className="text-white" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <Card className="p-6 bg-card">
          <h2 className="text-xl font-bold mb-4">Atividade Recente</h2>
          <div className="space-y-4">
            {devices && devices.length > 0 ? (
              devices.slice(0, 5).map((device) => (
                <div key={device.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-semibold">{device.deviceName}</p>
                    <p className="text-sm text-muted-foreground">{device.macAddress}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${device.isActive ? "text-green-500" : "text-red-500"}`}>
                      {device.isActive ? "Ativo" : "Inativo"}
                    </p>
                    {device.lastAccessedAt && (
                      <p className="text-xs text-muted-foreground">
                        {new Date(device.lastAccessedAt).toLocaleDateString("pt-BR")}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-center py-8">Nenhum dispositivo cadastrado</p>
            )}
          </div>
        </Card>
      </div>
    </PanelLayout>
  );
}
