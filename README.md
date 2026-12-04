# RotaCerta — Calculadora de Custos de Viagem

> Trabalho final da disciplina de **Integração Contínua**: uma Single Page Application (SPA) usada como produto para demonstrar, na prática, um processo completo de CI/CD — do commit à aplicação publicada e monitorada.

<!-- Novos badges serão adicionados conforme os demais workflows forem criados -->

![CI](https://github.com/LuizCenci/IC-SPA/actions/workflows/ci.yml/badge.svg?branch=develop)

| Entrega               | Link                                       |
| --------------------- | ------------------------------------------ |
| Repositório           | https://github.com/LuizCenci/IC-SPA        |
| Aplicação publicada   | _(será preenchido após o primeiro deploy)_ |
| Vídeo de apresentação | _(será preenchido na entrega final)_       |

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

Funcionalidades planejadas para a primeira versão (MVP):

- [ ] Cálculo do custo de combustível (distância × consumo × preço)
- [ ] Opção de viagem de ida e volta
- [ ] Inclusão de pedágios e custos extras (estacionamento, alimentação)
- [ ] Divisão do custo total entre passageiros
- [ ] Perfis de veículos pré-cadastrados (popular, sedan, SUV, moto) com consumo médio
- [ ] Preço médio de referência do combustível por estado (base de dados em JSON)
- [ ] Histórico das últimas simulações salvo no navegador (`localStorage`)
- [ ] Layout responsivo com espaços reservados para anúncios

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

> A lista será atualizada conforme o projeto evoluir.

## 5. Arquitetura da aplicação

Aplicação 100% client-side, sem backend. Os dados de referência (preços de combustível e perfis de veículos) ficam em arquivos JSON versionados junto ao código.

```
Usuário ──► Navegador ──► SPA (React, arquivos estáticos no GitHub Pages)
                              │
                              ├── src/domain/     regras de cálculo (funções puras, 100% testáveis)
                              ├── src/components/ componentes de interface
                              ├── src/data/       JSON com preços e perfis de veículos
                              └── localStorage    histórico de simulações
```

A separação entre **regras de negócio** (funções puras em `src/domain`) e **interface** facilita os testes automatizados e a medição de cobertura.

## 6. Estratégia de branches e versionamento

Estratégia baseada em um **Git Flow simplificado**:

| Branch                     | Finalidade                                       | Regras                                                                                                |
| -------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `main`                     | Código em produção. Todo merge dispara o deploy. | Protegida: só recebe merge via Pull Request vindo de `develop` (ou `hotfix/*`), com pipeline aprovado |
| `develop`                  | Integração das funcionalidades concluídas        | Protegida: só recebe merge via Pull Request com pipeline aprovado                                     |
| `feature/<nome>`           | Desenvolvimento de uma funcionalidade            | Criada a partir de `develop`, volta para `develop` via PR                                             |
| `fix/<nome>`               | Correção de bug não urgente                      | Criada a partir de `develop`                                                                          |
| `hotfix/<nome>`            | Correção urgente em produção                     | Criada a partir de `main`, volta para `main` e `develop`                                              |
| `ci/<nome>`, `docs/<nome>` | Mudanças de pipeline ou documentação             | Criadas a partir de `develop`                                                                         |

**Fluxo:**

```
feature/x ──PR──► develop ──PR (release)──► main ──► tag vX.Y.Z ──► deploy
```

**Versionamento:** [Semantic Versioning](https://semver.org/lang/pt-BR/) (`MAJOR.MINOR.PATCH`), com tags Git (`v0.1.0`, `v1.0.0`…) e GitHub Releases a cada entrega em `main`.

**Mensagens de commit:** padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) (`feat:`, `fix:`, `ci:`, `docs:`, `test:`, `chore:`).

### Proteção de branches

A branch padrão do repositório é `develop`. As branches `main` e `develop` são protegidas por _rulesets_ do GitHub (`protecao-main` e `protecao-develop`) com as mesmas regras:

- alterações entram somente via Pull Request (push direto é rejeitado);
- os checks `qualidade`, `testes` e `build` do workflow `CI` precisam passar antes do merge;
- número de aprovações exigidas: **0**, pois o projeto tem um único autor e o GitHub não permite aprovar o próprio PR — exigir aprovação travaria o fluxo; a garantia de qualidade vem dos checks obrigatórios;
- force push e exclusão da branch são bloqueados.

**Estratégia de merge:** apenas _merge commit_ (squash e rebase desabilitados), para preservar o histórico completo dos commits de cada branch.

## 7. Pipeline CI/CD

Fluxo de referência:

```
Commit/PR → Dependências → Qualidade → Testes → Segurança → Build → Deploy → Monitoramento
```

Etapas já implementadas no workflow `CI` (`.github/workflows/ci.yml`):

```mermaid
flowchart LR
    A[Push / Pull Request] --> B[qualidade]
    B --> C[testes]
    C --> D[build]
    D --> E[(Artefato rotacerta-dist)]
    C --> F[(Artefato coverage-report)]
```

Os jobs são encadeados (`needs`): se um falha, os seguintes não executam.

| Job         | O que faz                                                                                                                 |
| ----------- | ------------------------------------------------------------------------------------------------------------------------- |
| `qualidade` | `npm ci`, ESLint (`lint`), Prettier (`format:check`), TypeScript (`typecheck`) e validação dos workflows com `actionlint` |
| `testes`    | Executa os testes com cobertura (`test:coverage`, mínimo 80%), publica o resumo no job e o artefato `coverage-report`     |
| `build`     | Gera o build de produção com `BASE_PATH=/IC-SPA/` e publica o artefato `rotacerta-dist` (`dist/`), retido por 30 dias     |

**Gatilhos:**

| Evento              | Branches          | Observação                                       |
| ------------------- | ----------------- | ------------------------------------------------ |
| `push`              | `main`, `develop` | Valida o código após cada merge                  |
| `pull_request`      | `main`, `develop` | Valida o PR antes do merge (checks obrigatórios) |
| `workflow_dispatch` | qualquer          | Execução manual pela aba Actions                 |

O workflow usa permissões mínimas (`contents: read`) e cancela execuções antigas da mesma branch quando chega um novo commit (`concurrency`).

## 8. Testes automatizados

Os testes usam **Vitest** com **Testing Library**, em ambiente `jsdom`.

```bash
npm test                # executa todos os testes uma vez
npm run test:coverage   # executa os testes com relatório de cobertura
```

**Limite mínimo:** a cobertura de linhas, instruções, funções e ramificações deve ser de **no mínimo 80%**. Abaixo disso, o comando falha e, consequentemente, o job `testes` interrompe o pipeline.

**Onde ver o relatório:** no CI, o resumo da cobertura aparece na página de execução do job `testes`, e o relatório completo (HTML, lcov e JSON) é publicado como artefato `coverage-report` (retido por 14 dias). Localmente, ele é gerado na pasta `coverage/`.

_(Testes E2E com Playwright serão adicionados em uma próxima fase.)_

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

_(Em construção — análise de dependências, identificação de vulnerabilidades, SAST, secret scanning e uso de secrets/variáveis do GitHub.)_

## 11. Build e artefatos

_(Em construção — como o build é feito, quais arquivos compõem o artefato, em qual etapa ele é gerado e como é usado no deploy.)_

## 12. Deploy

_(Em construção — publicação automática no GitHub Pages a partir da branch `main`.)_

## 13. Monitoramento e observabilidade

_(Em construção — workflow agendado de health check da aplicação publicada, com verificação de conteúdo, novas tentativas e abertura automática de issue em caso de falha.)_

## 14. Docker (opcional)

_(Em construção — Dockerfile multi-stage, imagem com Nginx publicada no GitHub Container Registry.)_

## 15. Evidências

_(Em construção — prints e links de execuções do pipeline, PRs, releases e monitoramento.)_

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
