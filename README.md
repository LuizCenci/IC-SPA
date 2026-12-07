# RotaCerta — Calculadora de Custos de Viagem

> Trabalho final da disciplina de **Integração Contínua**: uma Single Page Application (SPA) usada como produto para demonstrar, na prática, um processo completo de CI/CD — do commit à aplicação publicada e monitorada.

[![CI](https://github.com/LuizCenci/IC-SPA/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/LuizCenci/IC-SPA/actions/workflows/ci.yml)
[![CodeQL](https://github.com/LuizCenci/IC-SPA/actions/workflows/codeql.yml/badge.svg)](https://github.com/LuizCenci/IC-SPA/actions/workflows/codeql.yml)
[![Monitoramento](https://github.com/LuizCenci/IC-SPA/actions/workflows/monitor.yml/badge.svg)](https://github.com/LuizCenci/IC-SPA/actions/workflows/monitor.yml)

| Entrega               | Link                                 |
| --------------------- | ------------------------------------ |
| Repositório           | https://github.com/LuizCenci/IC-SPA  |
| Aplicação publicada   | https://luizcenci.github.io/IC-SPA/  |
| Vídeo de apresentação | _(será preenchido na entrega final)_ |

---

## 1. Sobre o projeto

O **RotaCerta** é uma SPA que ajuda o usuário a planejar quanto vai gastar em uma viagem de carro. Informando distância, consumo do veículo, preço do combustível, pedágios e número de passageiros, a aplicação calcula o custo total, o custo por pessoa e o custo por quilômetro.

O foco do trabalho **não é a complexidade da aplicação**, e sim a qualidade do processo de desenvolvimento e entrega: versionamento com branches e Pull Requests, pipeline automatizado, testes, qualidade de código, segurança, build com artefato, deploy automático e monitoramento.

## 2. Serviço proposto

**Problema:** quem viaja de carro — sozinho, em família ou dividindo com amigos — frequentemente não sabe estimar o custo real do trajeto nem como dividi-lo de forma justa.

**Solução:** uma ferramenta web gratuita, rápida e sem cadastro que faz a simulação em segundos e funciona em qualquer dispositivo.

**Potencial de monetização** (não implementado, apenas previsto na interface):

- espaços para anúncios (banners laterais e entre resultados);
- conteúdo patrocinado de postos de combustível, hotéis e locadoras de veículos ao longo da rota;
- links de afiliados para seguros de viagem e serviços de tag de pedágio.

## 3. Funcionalidades

Funcionalidades da primeira versão (MVP), todas entregues:

- [x] Cálculo do custo de combustível (distância × consumo × preço)
- [x] Opção de viagem de ida e volta
- [x] Inclusão de pedágios e custos extras (estacionamento, alimentação)
- [x] Divisão do custo total entre passageiros
- [x] Perfis de veículos pré-cadastrados (popular, sedan, SUV, moto) com consumo médio
- [x] Preço médio de referência do combustível por estado (base de dados em JSON)
- [x] Histórico das últimas simulações salvo no navegador (`localStorage`)
- [x] Layout responsivo com espaços reservados para anúncios

## 4. Tecnologias utilizadas

| Camada                       | Ferramenta                                                   | Justificativa                                                                 |
| ---------------------------- | ------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| Linguagem                    | TypeScript                                                   | Tipagem estática reduz erros e serve como primeira camada de análise estática |
| Framework                    | React                                                        | Componentização e ecossistema maduro para SPAs                                |
| Build                        | Vite                                                         | Build rápido e geração de artefato estático (`dist/`)                         |
| Testes unitários/componentes | Vitest + Testing Library                                     | Integração nativa com Vite e relatório de cobertura                           |
| Testes E2E                   | Playwright                                                   | Valida a aplicação no navegador, como o usuário a utiliza                     |
| Lint / formatação            | ESLint + Prettier                                            | Padronização e detecção de problemas no código                                |
| CI/CD                        | GitHub Actions                                               | Integrado ao repositório, gratuito para repositórios públicos                 |
| Segurança                    | Dependabot, `npm audit`, Dependency Review, CodeQL, Gitleaks | Cobrem dependências, SAST e secret scanning                                   |
| Hospedagem                   | GitHub Pages                                                 | Gratuito, sem cartão de crédito e integrado ao GitHub Actions                 |
| Container (bônus)            | Docker + Nginx + GHCR                                        | Imagem da aplicação publicada no GitHub Container Registry                    |

## 5. Arquitetura da aplicação

Aplicação 100% client-side, sem backend. Os dados de referência (preços de combustível e perfis de veículos) ficam em arquivos JSON versionados junto ao código.

```
Usuário ──► Navegador ──► SPA (React, arquivos estáticos no GitHub Pages)
                              │
                              ├── src/domain/     regras de cálculo, validação, formatação e histórico (funções puras)
                              ├── src/components/ componentes de interface (formulário, resultado, histórico, anúncios)
                              ├── src/data/       JSON com preços e perfis de veículos
                              └── localStorage    histórico de simulações
```

A separação entre **regras de negócio** (funções puras em `src/domain`) e **interface** facilita os testes automatizados e a medição de cobertura.

## 6. Estratégia de branches e versionamento

Estratégia baseada em um **Git Flow simplificado**:

| Branch                     | Finalidade                                       | Regras                                                                                                                            |
| -------------------------- | ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `main`                     | Código em produção. Todo merge dispara o deploy. | Protegida: só recebe merge via Pull Request com pipeline aprovado. Por convenção da equipe, o PR vem de `develop` (ou `hotfix/*`) |
| `develop`                  | Integração das funcionalidades concluídas        | Protegida: só recebe merge via Pull Request com pipeline aprovado                                                                 |
| `feature/<nome>`           | Desenvolvimento de uma funcionalidade            | Criada a partir de `develop`, volta para `develop` via PR                                                                         |
| `fix/<nome>`               | Correção de bug não urgente                      | Criada a partir de `develop`                                                                                                      |
| `hotfix/<nome>`            | Correção urgente em produção                     | Criada a partir de `main`, volta para `main` e `develop`                                                                          |
| `ci/<nome>`, `docs/<nome>` | Mudanças de pipeline ou documentação             | Criadas a partir de `develop`                                                                                                     |

**Fluxo:**

```
feature/x ──PR──► develop ──PR (release)──► main ──► pipeline ──► deploy ──► tag vX.Y.Z + Release
```

**Versionamento:** [Semantic Versioning](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`), com tags Git (`v0.1.0`, `v1.0.0`…) e GitHub Releases. A versão é a do campo `version` do `package.json`: depois que o deploy de um push em `main` termina com sucesso, o job `release` cria a tag `vX.Y.Z` e a Release correspondente (se ainda não existirem). Para publicar uma nova versão, basta alterar o `version` antes de levar o código para `main`. Não há deploy disparado por tag.

**Mensagens de commit:** padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `ci:`, `docs:`, `test:`, `chore:`).

### Proteção de branches

A branch padrão do repositório é `develop`. As branches `main` e `develop` são protegidas por _rulesets_ do GitHub (`protecao-main` e `protecao-develop`) com as mesmas regras:

- alterações entram somente via Pull Request (push direto é rejeitado);
- os checks `qualidade`, `testes`, `build`, `seguranca`, `CodeQL`, `e2e` e `revisao-dependencias` (este só se aplica a PRs) precisam passar antes do merge; além deles, a regra de code scanning (`Require code scanning results`) exige o resultado do CodeQL;
- número de aprovações exigidas: **0**, pois o projeto tem um único autor e o GitHub não permite aprovar o próprio PR — exigir aprovação travaria o fluxo; a garantia de qualidade vem dos checks obrigatórios;
- force push e exclusão da branch são bloqueados.

**Estratégia de merge:** apenas _merge commit_ (squash e rebase desabilitados), para preservar o histórico completo dos commits de cada branch.

## 7. Pipeline CI/CD

Fluxo de referência:

```
Commit/PR → Qualidade → Testes ∥ Segurança → Build → E2E → Deploy → Release → Monitoramento
```

O pipeline é o workflow `CI` (`.github/workflows/ci.yml`), complementado pelo workflow `CodeQL` (`codeql.yml`, análise SAST em paralelo), pelo workflow `Docker` (`docker.yml`, imagem de container, [seção 14](#14-docker-opcional)) e pelo workflow `Monitoramento` (`monitor.yml`, depois que a aplicação está no ar).

```mermaid
flowchart LR
    G[Push / Pull Request] --> Q[qualidade]
    G --> CQ[CodeQL]
    G -. somente em PR .-> RD[revisao-dependencias]
    Q --> T[testes]
    Q --> S[seguranca]
    T --> B[build]
    S --> B
    B --> E[e2e]
    B -. artefato rotacerta-dist .-> E
    E --> D[deploy]
    S --> D
    D -. somente push na main .-> R[release]
    D -.->|depois, por agendamento| M[Monitoramento]
    T -. coverage-report .-> CR[(Artefato)]
```

Os jobs são encadeados (`needs`): se um falha, os seguintes não executam. O `CodeQL` e o `revisao-dependencias` não fazem parte da cadeia, mas são checks do PR (o `CodeQL` é obrigatório no ruleset). Os jobs `deploy` e `release` só rodam em `push` na `main`.

| Job                         | Responsabilidade                                                                                                             | O que interrompe o pipeline                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `qualidade`                 | `npm ci`, ESLint, Prettier, TypeScript e validação dos workflows com `actionlint`                                            | Aviso de lint, erro de tipo, arquivo fora do padrão ou workflow inválido            |
| `testes`                    | Testes com cobertura (`test:coverage`), resumo no job e artefato `coverage-report` (14 dias)                                 | Teste falhando ou cobertura abaixo de 80%                                           |
| `seguranca`                 | `npm audit --audit-level=high` e Gitleaks (commits do evento; histórico completo no agendamento semanal e no disparo manual) | Vulnerabilidade de severidade alta/crítica nas dependências ou segredo vazado       |
| `revisao-dependencias`      | Dependency Review: analisa as dependências alteradas pelo PR (somente em `pull_request`)                                     | Dependência nova ou alterada com vulnerabilidade de severidade moderada ou superior |
| `build`                     | Build de produção com `BASE_PATH=/IC-SPA/`; publica o artefato `rotacerta-dist` (30 dias) e, na `main`, o artefato do Pages  | Erro de tipos ou de compilação                                                      |
| `e2e`                       | Baixa o `rotacerta-dist` e executa o teste de fumaça Playwright (Chromium) contra o build                                    | Falha no teste E2E (o relatório `playwright-report` é publicado)                    |
| `deploy`                    | Publica o artefato no GitHub Pages e executa a verificação pós-deploy (`scripts/health-check.sh`, 6 tentativas)              | Falha na publicação ou aplicação não responde corretamente após o deploy            |
| `release`                   | Cria a tag `vX.Y.Z` e a GitHub Release com `rotacerta-vX.Y.Z.zip` e `sbom.spdx.json`                                         | Versão inválida ou falha ao criar a release (nenhuma release duplicada é criada)    |
| `CodeQL` (workflow próprio) | Análise estática de segurança (SAST) do código TypeScript                                                                    | Alerta de segurança detectado pelo conjunto `security-extended`                     |

**Gatilhos do `CI`:**

| Evento              | Branches          | Observação                                                                                                                               |
| ------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `push`              | `main`, `develop` | Valida o código após cada merge; na `main`, também faz deploy e release                                                                  |
| `pull_request`      | `main`, `develop` | Valida o PR antes do merge (checks obrigatórios)                                                                                         |
| `schedule`          | branch padrão     | Toda segunda-feira, 07:00 UTC: roda o CI completo (Gitleaks no histórico inteiro e `npm audit` com novos avisos); sem deploy nem release |
| `workflow_dispatch` | qualquer          | Execução manual pela aba Actions                                                                                                         |

O `CodeQL` roda em `push` e `pull_request` para `main` e `develop` e, também, semanalmente (segundas-feiras, 06:00 UTC).

**Permissões e concorrência:** o workflow usa permissões mínimas por padrão (`contents: read`); jobs que precisam de mais declaram só o necessário (`pages: write` e `id-token: write` no `deploy`, `contents: write` no `release`, `pull-requests: write` no `revisao-dependencias`). Execuções antigas da mesma branch são canceladas quando chega um novo commit (`concurrency`), exceto na `main`, para que nenhum deploy seja interrompido.

## 8. Testes automatizados

Os testes usam **Vitest** com **Testing Library**, em ambiente `jsdom`.

```bash
npm test                # executa todos os testes uma vez
npm run test:coverage   # executa os testes com relatório de cobertura
```

**Limite mínimo:** a cobertura de linhas, instruções, funções e ramificações deve ser de **no mínimo 80%**. Abaixo disso, o comando falha e, consequentemente, o job `testes` interrompe o pipeline.

**Onde ver o relatório:** no CI, o resumo da cobertura aparece na página de execução do job `testes`, e o relatório completo (HTML, lcov e JSON) é publicado como artefato `coverage-report` (retido por 14 dias). Localmente, ele é gerado na pasta `coverage/`.

**Suítes:** `src/domain/` (cálculo, validação, conversão de números, formatação, dados de referência e histórico), `src/components/` (formulário, resultado, histórico, cabeçalho, anúncios e rodapé) e `src/App.test.tsx` (integração). A cobertura atual fica em torno de 98% das linhas.

**Testes E2E:** `e2e/simulacao.spec.ts` cobre o fluxo principal (simular uma viagem, ida e volta, histórico após recarregar e erro de validação).

**Teste E2E (smoke test):** o **Playwright** abre o build de produção (`vite preview`, com `BASE_PATH=/IC-SPA/`) em um navegador Chromium e verifica que a página inicial carrega, com título e cabeçalho `RotaCerta` (`e2e/smoke.spec.ts`). No CI, o job `e2e` testa exatamente o artefato `rotacerta-dist` gerado pelo job `build`, e o deploy só ocorre se ele passar. Localmente: `npm run build` e depois `npm run test:e2e`.

## 9. Qualidade de código

| Ferramenta               | Papel                                                                                                                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint (`npm run lint`)  | Análise estática com regras recomendadas do TypeScript (com checagem de tipos), React Hooks, acessibilidade (`jsx-a11y`) e SonarJS; limite de complexidade ciclomática 10, proibição de `console.log` e exigência de `===` |
| Prettier                 | Formatação única para código e Markdown (`npm run format:check` verifica, `npm run format` corrige)                                                                                                                        |
| TypeScript (`typecheck`) | Checagem de tipos (incluindo variáveis e parâmetros não usados), sem gerar arquivos                                                                                                                                        |
| `actionlint`             | Valida a sintaxe dos workflows do GitHub Actions                                                                                                                                                                           |

**O pipeline falha se houver qualquer aviso de lint, erro de tipo, arquivo fora do padrão Prettier ou workflow inválido.** O ESLint roda com `--max-warnings 0`, então avisos também são tratados como erros.

**Versões fixadas:** o TypeScript está na série 6.0 (`~6.0.3`) e o ESLint na 9, por compatibilidade com os plugins utilizados (`typescript-eslint` e os plugins de React, acessibilidade e SonarJS).

## 10. Segurança

Todas as ferramentas escolhidas são **gratuitas para repositórios públicos, nativas do GitHub ou de uso direto no Actions e não exigem cadastro em serviço externo**.

| Requisito do enunciado            | Ferramenta                                      | Onde atua                                                                   | Justificativa                                                                                                                                          |
| --------------------------------- | ----------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Análise de dependências           | `npm audit --audit-level=high`                  | Job `seguranca`                                                             | Já vem com o npm; falha o pipeline se houver vulnerabilidade alta ou crítica                                                                           |
| Análise de dependências           | Dependency Review                               | Job `revisao-dependencias` (PRs)                                            | Bloqueia o PR que introduz dependência vulnerável (severidade moderada ou superior) antes de chegar à branch                                           |
| Atualização de dependências       | Dependabot (`.github/dependabot.yml`)           | PRs semanais para `develop`                                                 | Mantém pacotes npm (agrupados), GitHub Actions e imagens Docker atualizados                                                                            |
| Identificação de vulnerabilidades | Dependabot alerts e security updates            | Configurações do repositório                                                | Alerta e abre PR de correção quando surge uma vulnerabilidade conhecida                                                                                |
| SAST                              | CodeQL com `security-extended`                  | Workflow `CodeQL` (push, PR e semanal)                                      | Análise estática de código JavaScript/TypeScript; o conjunto estendido inclui mais consultas de segurança que o padrão. É check obrigatório no ruleset |
| Vulnerabilidades da imagem        | Trivy                                           | Workflow `Docker`                                                           | Falha com vulnerabilidade alta ou crítica corrigível no sistema da imagem                                                                              |
| Secret scanning                   | Gitleaks                                        | Job `seguranca` (commits do evento; histórico completo no semanal e manual) | Em push e PR varre os commits do evento; a varredura semanal (`schedule`) e o disparo manual percorrem todo o histórico                                |
| Secret scanning                   | Secret scanning e push protection do GitHub     | Configurações do repositório                                                | Bloqueia o push que contém um segredo conhecido, antes mesmo do pipeline                                                                               |
| Secrets e variáveis               | `GITHUB_TOKEN` efêmero, `vars.APP_URL`          | Workflows                                                                   | O token é gerado a cada execução e expira ao final; a URL monitorada fica em variável do repositório. **Nenhuma credencial está no código**            |
| Permissões                        | `permissions` de menor privilégio               | Workflows e jobs                                                            | Padrão `contents: read`; cada job eleva apenas o que precisa                                                                                           |
| Cadeia de suprimentos             | Actions fixadas por SHA                         | Todos os workflows                                                          | Uma tag pode ser movida por terceiros; o SHA do commit não. O Dependabot atualiza os SHAs                                                              |
| Cadeia de suprimentos             | Lockfile + `npm ci`                             | Todos os jobs que instalam pacotes                                          | Instala exatamente as versões do `package-lock.json`, de forma reprodutível                                                                            |
| Cadeia de suprimentos             | SBOM (SPDX)                                     | Anexado a cada release                                                      | Inventário de componentes do projeto (`sbom.spdx.json`) gerado com `anchore/sbom-action`                                                               |
| Reporte de vulnerabilidades       | `SECURITY.md` e private vulnerability reporting | Aba Security                                                                | Canal privado para reportar falhas, com resposta em até 7 dias                                                                                         |

O job `CodeQL` e o check de resultados de code scanning são coisas distintas: o sucesso do job indica apenas que a análise rodou; é a regra `Require code scanning results` do ruleset que faz alertas de severidade alta ou superior bloquearem o merge.

**Resultado:** vulnerabilidade alta/crítica em dependência, segredo vazado ou alerta do CodeQL fazem o check correspondente falhar, e o ruleset impede o merge do PR.

## 11. Build e artefatos

**Como o build é feito:** `npm run build`, que executa `tsc -b && vite build`. Primeiro o TypeScript verifica os tipos (erro de tipo interrompe o build); depois o Vite gera os arquivos estáticos otimizados. No CI, a variável `BASE_PATH=/IC-SPA/` define o prefixo das URLs, necessário porque o GitHub Pages serve o projeto em `/IC-SPA/` e não na raiz do domínio.

**Conteúdo do artefato (`dist/`):**

```
dist/
├── index.html
├── favicon.svg
└── assets/
    ├── index-<hash>.js
    └── index-<hash>.css
```

Os nomes dos arquivos em `assets/` levam um **hash do conteúdo**. Assim, quando o código muda, o nome muda e os navegadores baixam a nova versão (_cache busting_); enquanto o conteúdo é o mesmo, o arquivo em cache continua válido.

**Onde é gerado:** no job `build`, que publica o artefato `rotacerta-dist` (retido por 30 dias). **O mesmo artefato** é usado nas etapas seguintes, garantindo que o que foi testado é o que vai ao ar:

- **e2e:** baixa o `rotacerta-dist` e executa os testes contra ele;
- **Pages:** na `main`, o mesmo `dist/` é empacotado como artefato do GitHub Pages e publicado pelo job `deploy`;
- **Release:** o job `release` baixa o `rotacerta-dist` e o compacta em `rotacerta-vX.Y.Z.zip`, anexado à release junto com o `sbom.spdx.json`.

## 12. Deploy

A aplicação é publicada no **GitHub Pages**, usando GitHub Actions como fonte de publicação: https://luizcenci.github.io/IC-SPA/

- **Quando:** todo push/merge na `main` executa o pipeline completo e, se todos os jobs anteriores passarem, o job `deploy` publica a aplicação. Em `develop` e em PRs o deploy não é executado.
- **Pré-requisitos do `deploy`:** `build`, `seguranca` e `e2e` concluídos com sucesso.
- **Ambiente `github-pages`:** restrito à branch `main`, ou seja, nenhuma outra branch consegue publicar.
- **Permissões:** o job tem `pages: write` e `id-token: write` (autenticação OIDC do Pages), sem segredos armazenados.
- **Concorrência:** grupo `pages` sem cancelamento, para que um deploy em andamento nunca seja interrompido por outro.
- **Verificação pós-deploy:** logo após publicar, o job executa `scripts/health-check.sh` (o mesmo usado no monitoramento) com até 6 tentativas. Se a aplicação não responder corretamente, o job falha.
- **Release:** concluído o deploy, o job `release` cria a tag e a GitHub Release da versão (veja a seção 6).

**Rollback:** como todo deploy parte de um commit em `main`, reverter é simples: faz-se o _revert_ do commit via Pull Request e o pipeline publica a versão anterior.

## 13. Monitoramento e observabilidade

O workflow `Monitoramento` (`.github/workflows/monitor.yml`) verifica periodicamente a aplicação publicada.

**Execução:** a cada 30 minutos (`cron`) e manualmente pela aba Actions (`workflow_dispatch`). A URL vem da variável do repositório `APP_URL`; se ela não estiver definida, o monitoramento é ignorado com um aviso.

**O que o health check verifica** (`scripts/health-check.sh`):

1. a página responde com **HTTP 200**;
2. o HTML contém o texto **`RotaCerta`** (garante que é a aplicação, e não uma página de erro com status 200);
3. o primeiro **asset JavaScript** referenciado no HTML também responde **HTTP 200** (detecta deploy com arquivos quebrados).

São feitas **3 tentativas com 10 segundos de intervalo**, para evitar alertas por instabilidade momentânea. O resumo da execução (status, tempo de resposta, resultado de cada verificação) aparece na página do job.

**Ciclo de vida do alerta:**

| Situação                                          | Ação automática                                                                    |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Todas as tentativas falham e não há alerta aberto | Cria uma issue com o rótulo `monitoramento`, com URL, data/hora e link da execução |
| Falha e já existe issue `monitoramento` aberta    | Adiciona um comentário na mesma issue (sem duplicar)                               |
| Aplicação volta a responder e há issue aberta     | Comenta a recuperação e **fecha** a issue                                          |

Em qualquer falha, o workflow também termina em **vermelho**.

**Como demonstrar uma falha:** na aba Actions, abra o workflow `Monitoramento`, clique em **Run workflow** e informe no campo `url` um endereço inválido, por exemplo `https://luizcenci.github.io/IC-SPA/inexistente/`. Após as tentativas, o job fica vermelho e a issue é criada. Para ver a recuperação, execute novamente sem informar URL: a issue é comentada e fechada.

O equivalente pela linha de comando (GitHub CLI):

```bash
# simula a falha
gh workflow run Monitoramento -f url=https://luizcenci.github.io/IC-SPA/inexistente/
```

```bash
# recuperação (usa vars.APP_URL)
gh workflow run Monitoramento
```

**CI/CD × Monitoramento:**

|                       | CI/CD                                                      | Monitoramento                                                                |
| --------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Pergunta que responde | O código que vou publicar está correto e seguro?           | A aplicação que está no ar continua funcionando?                             |
| Quando atua           | A cada commit, PR e merge                                  | De forma contínua e agendada, independente de mudanças no código             |
| O que detecta         | Erros de código, testes, vulnerabilidades, falhas de build | Indisponibilidade, página quebrada, assets ausentes, problemas da plataforma |
| Resultado da falha    | Bloqueia o merge ou o deploy                               | Registra a falha no histórico e abre uma issue                               |

O CI/CD garante a qualidade **antes** da entrega; o monitoramento observa a aplicação **depois** dela.

## 14. Docker (opcional)

A aplicação também é distribuída como imagem de container, publicada no GitHub Container Registry como `ghcr.io/luizcenci/ic-spa`.

**`Dockerfile` multi-stage:**

| Estágio | Imagem base                          | O que faz                                                                                  |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------------------ |
| `build` | `node:22-alpine`                     | `npm ci` e `npm run build`, com a aplicação na raiz (`BASE_PATH=/`)                        |
| final   | `nginxinc/nginx-unprivileged:alpine` | Recebe somente o `dist/` e serve os arquivos na porta 8080; Node e código-fonte ficam fora |

**Cuidados adotados:** o container roda como usuário sem privilégios (UID 101), os pacotes do Alpine são atualizados no build, há `HEALTHCHECK`, rotas desconhecidas devolvem o `index.html`, o `index.html` não é mantido em cache e os arquivos de `assets/` (com hash no nome) são cacheados por um ano. O `.dockerignore` impede que `node_modules`, `.git` e arquivos `.env` entrem no contexto de build.

**Executar a imagem publicada:**

```bash
docker run --rm -p 8080:8080 ghcr.io/luizcenci/ic-spa:latest
```

**Construir localmente:**

```bash
docker build -t rotacerta .
docker run --rm -p 8080:8080 rotacerta
```

Em seguida, abra http://localhost:8080.

**Integração no pipeline** (`.github/workflows/docker.yml`):

1. o job `docker` constrói a imagem, analisa vulnerabilidades com **Trivy** (falha com severidade alta ou crítica que já tenha correção; o relatório vai para o Code scanning) e testa o container em execução. É check obrigatório nos PRs;
2. o job `publicar-imagem` roda somente na `main` e envia a imagem ao GHCR com as tags `latest`, `X.Y.Z` (do `package.json`) e `sha-<commit>`, usando apenas o `GITHUB_TOKEN`.

## 15. Evidências

Links para execuções, Pull Requests e releases reais deste repositório.

| Critério                      | Evidência                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Git, branches e versionamento | [Rulesets de proteção](https://github.com/LuizCenci/IC-SPA/rules) · [PRs mergeados](https://github.com/LuizCenci/IC-SPA/pulls?q=is%3Apr+is%3Amerged) · [Releases](https://github.com/LuizCenci/IC-SPA/releases)                                                                                                                                                          |
| Pipeline CI/CD                | [Execução completa na `main`](https://github.com/LuizCenci/IC-SPA/actions/runs/47423441440), da qualidade à release                                                                                                                                                                                                                                                      |
| Qualidade de código           | [Lint quebrado interrompe o pipeline](https://github.com/LuizCenci/IC-SPA/actions/runs/47700153997) ([PR #26](https://github.com/LuizCenci/IC-SPA/pull/26), fechado sem merge)                                                                                                                                                                                           |
| Testes automatizados          | [Teste quebrado impede build e deploy](https://github.com/LuizCenci/IC-SPA/actions/runs/47700144015) ([PR #25](https://github.com/LuizCenci/IC-SPA/pull/25), fechado sem merge) · artefato `coverage-report` em [cada execução](https://github.com/LuizCenci/IC-SPA/actions/runs/47423441440)                                                                            |
| Segurança                     | [Gitleaks bloqueia um segredo falso](https://github.com/LuizCenci/IC-SPA/actions/runs/47700177069) ([PR #27](https://github.com/LuizCenci/IC-SPA/pull/27), fechado sem merge) · [Workflow CodeQL](https://github.com/LuizCenci/IC-SPA/actions/workflows/codeql.yml) · [PRs do Dependabot](https://github.com/LuizCenci/IC-SPA/pulls?q=is%3Apr+author%3Aapp%2Fdependabot) |
| Build e artefatos             | Artefato `rotacerta-dist` na [execução do CI](https://github.com/LuizCenci/IC-SPA/actions/runs/47423441440) · `.zip` e SBOM na [release v1.0.0](https://github.com/LuizCenci/IC-SPA/releases/tag/v1.0.0)                                                                                                                                                                 |
| Deploy                        | [Aplicação publicada](https://luizcenci.github.io/IC-SPA/) · job `deploy` na [execução da `main`](https://github.com/LuizCenci/IC-SPA/actions/runs/47423441440)                                                                                                                                                                                                          |
| Monitoramento                 | [Histórico de execuções](https://github.com/LuizCenci/IC-SPA/actions/workflows/monitor.yml) · [Issue aberta e fechada automaticamente](https://github.com/LuizCenci/IC-SPA/issues/29)                                                                                                                                                                                    |
| Docker (bônus)                | [Workflow Docker](https://github.com/LuizCenci/IC-SPA/actions/workflows/docker.yml) · [PR da containerização](https://github.com/LuizCenci/IC-SPA/pull/24)                                                                                                                                                                                                               |

### Capturas de tela

Clique em um tema para ver as imagens.

<details>
<summary>Aplicação publicada</summary>

**Aplicação no computador**

<img src="docs/evidencias/app-desktop.png" alt="Aplicação no computador" width="600">

**Aplicação no celular**

<img src="docs/evidencias/app-mobile.png" alt="Aplicação no celular" width="280">

</details>

<details>
<summary>Git, branches e versionamento</summary>

**Rulesets de proteção**

![Rulesets de proteção](docs/evidencias/01-branches-rulesets.png)

**Regras da branch main**

![Regras da branch main](docs/evidencias/01b-ruleset-main.png)

**Regras da branch develop**

![Regras da branch develop](docs/evidencias/01c-ruleset-develop.png)

**Release v1.1.0**

![Release v1.1.0](docs/evidencias/11-release.png)

</details>

<details>
<summary>Pipeline CI/CD</summary>

**CI aprovado no Pull Request #30**

![CI aprovado no Pull Request #30](docs/evidencias/02-pr-checks-verdes.png)

**Pipeline completo na main**

![Pipeline completo na main](docs/evidencias/03-pipeline-main.png)

</details>

<details>
<summary>Testes e qualidade</summary>

**Resumo de testes e cobertura**

![Resumo de testes e cobertura](docs/evidencias/04-cobertura.png)

**Pipeline interrompido por teste quebrado**

![Pipeline interrompido por teste quebrado](docs/evidencias/05-pr-bloqueado-teste.png)

**Pipeline interrompido por erro de lint**

![Pipeline interrompido por erro de lint](docs/evidencias/06-pr-bloqueado-lint.png)

</details>

<details>
<summary>Segurança</summary>

**Gitleaks bloqueando um segredo falso**

![Gitleaks bloqueando um segredo falso](docs/evidencias/07-segredo-bloqueado.png)

**Code scanning sem alertas**

![Code scanning sem alertas](docs/evidencias/08-codeql.png)

**Pull Requests do Dependabot**

![Pull Requests do Dependabot](docs/evidencias/09-dependabot.png)

</details>

<details>
<summary>Build, artefatos e deploy</summary>

**Artefatos da execução**

![Artefatos da execução](docs/evidencias/10-artefato.png)

**Histórico de deploys no GitHub Pages**

![Histórico de deploys no GitHub Pages](docs/evidencias/12-deploy-pages.png)

</details>

<details>
<summary>Monitoramento</summary>

**Histórico do monitoramento**

![Histórico do monitoramento](docs/evidencias/13-monitor-historico.png)

**Issue aberta e fechada automaticamente**

![Issue aberta e fechada automaticamente](docs/evidencias/14-monitor-issue.png)

</details>

<details>
<summary>Docker</summary>

**Imagem publicada no GitHub Container Registry**

<img src="docs/evidencias/15-ghcr.png" alt="Imagem publicada no GitHub Container Registry" width="500">

</details>

---

## Como executar localmente

**Pré-requisito:** Node.js 22 (versão em `.nvmrc`).

```bash
git clone https://github.com/LuizCenci/IC-SPA.git
cd IC-SPA
npm ci            # instala as dependências exatamente como no lockfile
npm run dev       # servidor de desenvolvimento
npm test          # testes
npm run lint      # análise estática
npm run build     # build de produção em dist/
npm run preview   # serve o build localmente
```

## Autor

Luiz Cenci — Disciplina de Integração Contínua
