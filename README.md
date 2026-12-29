# QuimiPort Web

Interface web para o gerenciamento e a consulta de produtos químicos e cargas químicas portuárias, integrada à [QuimiPort API](https://github.com/BugHunt3rs/API).

## Sumário

- [Descrição da solução](#descrição-da-solução)
- [Tecnologias](#tecnologias)
- [Como rodar localmente](#como-rodar-localmente)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Arquitetura e decisões técnicas](#arquitetura-e-decisões-técnicas)
- [Progresso atual](#progresso-atual)
- [Integrantes do grupo](#integrantes-do-grupo)

---

## Descrição da solução

O QuimiPort Web é o front-end do sistema QuimiPort. Ele consome a API REST do back-end respeitando a autenticação por token Bearer e as permissões por perfil:

- **Administrador (`ADMIN`) e Operador (`OPERATOR`):** consultam e gerenciam produtos químicos, registram cargas, entregam documentação obrigatória e executam as transições de status permitidas.
- **Despachante (`DISPATCHER`):** possui acesso apenas de consulta (lista de cargas, detalhes da carga e lista de produtos químicos).

---

## Tecnologias

| Item                                | Tecnologia           | Motivo da escolha                                                                     |
| :---------------------------------- | :------------------- | :------------------------------------------------------------------------------------ |
| Build e servidor de desenvolvimento | Vite 6               | Inicialização rápida e suporte nativo a TypeScript e ES Modules                       |
| Biblioteca de interface             | React 19             | Requisito do desafio, com componentes funcionais e hooks                              |
| Linguagem                           | TypeScript           | Tipagem estática alinhada aos contratos da API                                        |
| Roteamento                          | React Router 7       | Rotas aninhadas para layout compartilhado e proteção por autenticação/perfil          |
| Cliente HTTP                        | Axios                | Interceptores para envio automático do token Bearer e tratamento padronizado de erros |
| Decodificação de JWT                | `jwt-decode`         | Leitura segura do payload do token (compatível com `exp` padrão JWT e `expiresAt`)    |
| Estado de servidor e cache          | TanStack React Query | Cache, refetch, estados de carregamento e erro sem `useEffect` repetitivo             |
| Ícones                              | Phosphor Icons       | Conjunto leve e consistente de ícones para busca, ações e feedback                    |
| Estilização                         | Tailwind CSS 4       | Tokens centralizados em CSS (`@theme`) com estilização consistente                    |

---

## Como rodar localmente

Requisitos: Node.js e a QuimiPort API em execução (padrão `http://localhost:3000`).

1. **Instale as dependências:**

   ```bash
   npm install
   ```

2. **Configure as variáveis de ambiente** (opcional se a API estiver em `http://localhost:3000`):

   ```bash
   cp .env.example .env
   ```

3. **Inicie o servidor de desenvolvimento:**

   ```bash
   npm run dev
   ```

   A aplicação sobe em `http://localhost:3001` (porta separada da API).

### Outros scripts

```bash
# Verificação de tipos TypeScript
npm run typecheck

# Build de produção
npm run build

# Visualização do build local
npm run preview
```

---

## Variáveis de ambiente

| Variável                        | Descrição                                            | Valor padrão             |
| :------------------------------ | :--------------------------------------------------- | :----------------------- |
| `VITE_API_BASE_URL`             | URL base da QuimiPort API                            | `http://localhost:3000`  |
| `VITE_ACCESS_TOKEN_STORAGE_KEY` | Chave usada no `localStorage` para o token de acesso | `quimiport_access_token` |

---

## Arquitetura e decisões técnicas

```text
src/
  auth/          Contexto de autenticação e sessão do usuário
  components/    Componentes compartilhados (layout desktop, guarda de rotas, ícone QuimiPort)
  constants/     Rotas, rótulos de perfil, mensagens de erro e apresentação de status
  pages/         Páginas da aplicação
  sdk/           Cliente HTTP estilo Axios, SDK tipado da API, erros e armazenamento do token
    types/       Tipos separados por domínio (api, auth, chemical, chemicalCargo, riskClass, compatibilityGroup, measureUnit, requiredDocumentation, technicalManager)
  utils/         Códigos/métodos HTTP e formatação de datas pt-BR (UTC seguro)
```

### Principais decisões

- **SDK dedicado em `src/sdk/` com Axios e React Query:** nenhuma página ou componente chama `fetch` ou `axios` diretamente. `src/sdk/httpClient.ts` usa uma instância Axios com interceptor que anexa `Authorization: Bearer <token>` automaticamente e normaliza erros (incluindo redirecionamento em `401`). `src/sdk/queryClient.ts` centraliza o `QueryClient` e as `QUERY_KEYS` do TanStack React Query.
- **Decodificação de JWT com `jwt-decode`:** `src/sdk/tokenStorage.ts` usa `jwt-decode` em vez de decodificação Base64 manual e lê `exp` (com fallback para `expiresAt`).
- **Barrel file em `src/sdk/index.ts`:** centraliza a API pública do SDK, permitindo que o restante da aplicação importe clientes, erros e tipos a partir de `@/sdk` sem depender dos caminhos internos.
- **Tipos separados por domínio em `src/sdk/types/`:** substitui um único arquivo `types.ts` por arquivos pequenos e coesos (`api.ts`, `auth.ts`, `chemical.ts`, `chemicalCargo.ts`, `riskClass.ts`, `compatibilityGroup.ts`, `measureUnit.ts`, `requiredDocumentation.ts`, `technicalManager.ts`).
- **Códigos e métodos HTTP em `src/utils/httpStatusCodes.ts`:** evita números e strings mágicas usando nomes explícitos (`HTTP_STATUS_CODES.Unauthorized`, `HTTP_STATUS_CODES.NoContent`, `HTTP_STATUS_CODES.NetworkError`, `HTTP_METHODS.POST`).
- **Fonte única de verdade na API:** cada tabela de apoio possui endpoint e método dedicados (`/v1/riskClass`, `/v1/compatibilityGroup`, `/v1/measureUnity`, `/v1/requiredDocumentation`, `/v1/technicalManager`), e as regras de transição de status vêm de `/v1/chemicalCargoStatus/transitions`. O arquivo `src/constants/cargoStatus.ts` guarda apenas metadados visuais (rótulo em português e cor da faixa lateral).
- **Dicionário de erros como objeto e mensagens centralizadas:** as traduções de erros da API (`src/sdk/errors.ts`) usam `Record<string, string>` e as mensagens da interface ficam em `src/constants/errorMessages.ts`, evitando strings soltas.
- **Fluxo linear no login:** `AuthContext.login()` retorna `{ isAuthenticated, errorMessage }` para que a página de login apenas decida entre navegar ou exibir a mensagem de erro, sem `try/catch` duplicado na camada visual.
- **Proteção de rotas com `React Router`:** `ProtectedRoute` avalia o estado de acesso via `switch` (`UNAUTHENTICATED`, `FORBIDDEN`, `ALLOWED`), redirecionando usuários não autenticados para `/login` e despachantes que tentem acessar rotas operacionais para `/cargas`.
- **Foco atual em desktop:** nesta etapa, o layout prioriza telas desktop (barra lateral fixa à esquerda e área principal ampla), evitando complexidade desnecessária de navegação mobile.
- **Identidade visual Port Control Slate:** fundo neutro claro (`#F6F7F8`), superfícies brancas com bordas finas, destaque único em verde-petróleo (`#0F5C5C`), tipografia `IBM Plex Sans` + `IBM Plex Mono` para códigos, e faixas laterais discretas (`border-l-4`) para indicar status.
- **CORS na API:** adicionado middleware de CORS no back-end (configurável por `CORS_ORIGIN`) para suportar requisições cross-origin tanto em desenvolvimento quanto em produção/Docker, em vez de depender apenas de proxy do Vite.
- **Formulário reutilizável em modal e página dedicada:** `CargoRegistrationForm` é compartilhado entre o modal acionado direto na lista (`/cargas`, evitando perda de contexto) e a rota dedicada (`/cargas/nova`).
- **Convenções de código:** componentes declarados com `export default function`, arrow functions restritas a callbacks de funções de ordem superior (`map`, `filter`, `find`, `some`), zero números mágicos e comentários apenas quando estritamente necessários.

---

## Progresso atual

- [x] Fundação do projeto (Vite, React 19, TypeScript, Tailwind CSS 4, React Router)
- [x] SDK dedicado da API com `httpClient` estilo Axios e tipos separados por domínio
- [x] Endpoints dedicados de tabelas de apoio (`/v1/riskClass`, `/v1/compatibilityGroup`, `/v1/measureUnity`, `/v1/requiredDocumentation`, `/v1/technicalManager`) e transições (`/v1/chemicalCargoStatus/transitions`) integrados ao SDK
- [x] Página 1: Login (`/login`) e proteção de rotas por autenticação e perfil
- [x] Página 2: Lista de cargas químicas (`/cargas`) com busca, filtro por status, link para detalhes e ação de registro restrita a `ADMIN`/`OPERATOR`
- [x] Página 3: Detalhes da carga (`/cargas/:id`) com dados completos, produto químico associado (ONU, classe de risco e grupo de compatibilidade) e registro de entrega de documentação para `ADMIN`/`OPERATOR`
- [x] Página 4: Registro de carga em formulário reutilizável (`CargoRegistrationForm`), acessível por modal em `/cargas` e pela rota dedicada `/cargas/nova` (somente produtos ativos, validação de quantidade > 0 e responsável técnico obrigatório)
- [ ] Página 5: Atualização de status da carga (`/cargas/:id/status`)
- [ ] Página 6: Produtos químicos (`/produtos`)
- [ ] Página 7: Administração de cargas (`/administracao`)

---

## Integrantes do grupo

- Bruno Andrade Ribeiro - RM374834
- João Luiz Martins Neto - RM376860
