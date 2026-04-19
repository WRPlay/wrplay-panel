# WR Play - TODO

## Banco de Dados e Backend
- [x] Criar schema do banco de dados (dispositivos, listas, DNS, personalizações)
- [x] Implementar APIs tRPC para gerenciamento de dispositivos
- [x] Implementar APIs tRPC para gerenciamento de listas M3U8
- [x] Implementar APIs tRPC para controle de DNS (em massa e manual)
- [x] Implementar APIs tRPC para upload e gerenciamento de logo/fundo
- [x] Implementar autenticação de admin (owner) com proteção de rotas
- [ ] Criar portal URL pública para consulta de configurações do app

## Painel Web (Frontend)
- [x] Configurar tema dark estilo Netflix com Tailwind CSS
- [x] Criar layout com sidebar de navegação
- [x] Implementar autenticação de admin (owner) com login
- [x] Criar dashboard com resumo de dispositivos e listas
- [x] Criar página de gerenciamento de dispositivos (CRUD)
- [x] Criar página de gerenciamento de listas M3U8
- [ ] Implementar proteção por senha para listas
- [ ] Implementar controle de data de vencimento
- [x] Criar página de gerenciamento de DNS (em massa e manual)
- [x] Criar página de personalização visual (logo, fundo)
- [ ] Implementar upload de imagens para logo e fundo

## App Desktop WR Play (Electron)
- [x] Configurar projeto Electron para Windows
- [x] Criar reprodutor de vídeo IPTV estilo Netflix
- [x] Implementar autenticação por MAC address e chave
- [x] Implementar sincronização com portal URL do painel
- [x] Implementar aplicação de personalização visual (logo, fundo)
- [x] Implementar controle de vencimento (bloqueio automático)
- [x] Implementar carregamento de listas M3U8/HLS/TS/MPEGTS
- [ ] Implementar suporte a senha para listas protegidas

## Hospedagem e Entrega
- [x] Configurar hospedagem gratuita para painel web
- [x] Gerar instalador .exe do WR Play para Windows
- [x] Criar documentação completa (README, guias, FAQ)
- [ ] Criar script de deploy automático
- [x] Entregar projeto ao usuário