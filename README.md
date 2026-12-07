# GRAN7 HELP — Portal de Suporte e Chamados Técnicos

![GRAN7 HELP Banner](/src/assets/images/gran7_help_banner_1783596084990.jpg)

## Portal Corporativo de Gestão de Incidentes, Diagnósticos Agronômicos e SLAs

O **GRAN7 HELP** é o ecossistema oficial de suporte técnico e gestão de chamados da **Gran7**. Desenvolvido com foco na agilidade do atendimento de campo e na precisão científica, a plataforma conecta produtores rurais, consultores e a equipe técnica de engenheiros agrônomos para resolver ocorrências, planejar diagnósticos de nutrição e otimizar a fisiologia vegetal em tempo recorde.

---

### 🧬 Recursos e Diferenciais da Plataforma

*   **🎫 Central de Chamados de Alta Performance**: Fluxo completo de abertura, categorização, atribuição e resolução de chamados técnicos estruturados por nível de prioridade (Baixa, Média, Alta, Crítica) e categorias agronômicas (Nutrição, Pragas, Doenças, Solo, Tecnologia de Aplicação).
*   **⚡ Inteligência Artificial Integrada**: Pré-análise inteligente de sintomas agrícolas por meio de IA, fornecendo sugestões imediatas de diagnóstico, estimativa de prioridade e justificativas técnicas para o agrônomo responsável.
*   **📊 Monitoramento e Analytics de SLA**: Dashboard analítico em tempo real para controle de indicadores chaves (KPIs), volumetria de chamados, prazos de conformidade de SLA e relatórios consolidados exportáveis em PDF.
*   **🔌 Chamados no Banco de Dados (Supabase)**: Todos os chamados são gravados exclusivamente no banco de dados Supabase — não há mais cópia em arquivo JSON. Se o banco estiver indisponível ou não configurado, a criação/edição de chamados retorna erro em vez de salvar localmente. Chamados de um antigo `tickets-db-local.json` podem ser migrados uma única vez pelo botão de sincronização (POST `/api/supabase/sync`).
*   **🔒 Segurança e Gestão de Acessos**: Painel de administração de usuários para controle de permissões por papéis (Administrador, Técnico, Solicitante) e redefinição obrigatória de senha inicial.

---

### ⚙️ Instruções de Uso & Execução Local

#### Pré-requisitos
*   **Node.js** (v18 ou superior)
*   **npm** ou **yarn**

#### Inicialização do Ambiente
1.  **Instalação de Dependências**:
    ```bash
    npm install
    ```
2.  **Execução do Servidor de Desenvolvimento**:
    ```bash
    npm run dev
    ```
3.  **Acesso ao Portal**:
    Abra o seu navegador e acesse: [http://localhost:3000](http://localhost:3000)

---

*Desenvolvido pela equipe de Engenharia de Sistemas da Gran7, integrando biotecnologia, suporte de excelência e tecnologia de ponta para a agricultura de precisão.*
