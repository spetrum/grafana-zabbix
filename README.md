# Grafana Zabbix · Five IT

A versão **6.13.0-flex.2** personaliza o painel **Zabbix Problems** do [Grafana Zabbix](https://github.com/grafana/grafana-zabbix). No layout **Table**, a tabela acompanha a largura do painel quando o operador redimensiona a janela ou muda de monitor. A base desta versão é o [commit 23af246](https://github.com/grafana/grafana-zabbix/commit/23af246d2aa72f90402e89cbfc6c355544f3cc08).

## O que mudou no painel Problems

Por padrão, o navegador distribui a largura disponível entre as colunas visíveis de acordo com os cabeçalhos e os dados da página atual. Textos longos quebram em várias linhas, inclusive tags e nomes de hosts sem espaços. A altura da linha acompanha o conteúdo. As larguras podem mudar quando chegam novos eventos ou quando o operador filtra a tabela.

A coluna **Problem** mantém uma largura mínima de 200 px. Quando as larguras mínimas das colunas ultrapassam a largura do painel, a tabela permite rolagem horizontal. O layout **List** permanece igual.

### Como escolher o modo de largura

No editor do painel, selecione **Table** e ajuste as opções abaixo.

| Comportamento | Auto width for all columns | Auto width for Problem |
| --- | --- | --- |
| Ajustar todas as colunas e quebrar textos longos (padrão) | Ligado | Oculto |
| Dar o espaço restante a Problem e permitir o ajuste das demais colunas | Desligado | Ligado |
| Usar larguras manuais em todas as colunas | Desligado | Desligado |

O modo automático preserva os valores em `resizedColumns`. Para recuperar as larguras salvas, desligue as duas opções. Para configurar por JSON, use `options.autoAllColumns` e `options.autoProblemWidth`. Quando a primeira opção está ligada, ela tem prioridade sobre a segunda.

## Instalação e testes da edição Five IT

Consulte o [guia da flex.2](FLEX.md) para compilar, instalar, testar e reverter a versão. A compilação de laboratório para Linux x86-64 é **não assinada** e mantém os IDs originais do app, da fonte de dados e do painel. Use apenas uma versão por instância. O comando de instalação do catálogo na documentação original instala a edição oficial e pode substituir a edição Five IT.

Os [testes de interface](tests/flex/flexlab.spec.ts) usam dados simulados no Grafana OSS 13.4.0. Eles cobrem os três modos, temas claro e escuro, tabelas com 8 e 19 colunas e janelas de 640 a 3840 px. O código Go da fonte de dados permanece igual ao da revisão de origem.

## Organização das branches

| Branch | Finalidade |
| --- | --- |
| `main` | Referência do projeto oficial, atualizada a partir de `grafana/grafana-zabbix` sem alterações locais |
| `fiveit` | Versão da Five IT validada para uso pela equipe |
| `develop` | Desenvolvimento e testes antes da integração em `fiveit` |

Para incorporar uma atualização oficial, sincronize `main` com o projeto de origem, integre-a em `develop` e execute os testes antes de promover as alterações para `fiveit`.

---

# Zabbix plugin for Grafana

[![Version](https://badge.fury.io/gh/grafana%2Fgrafana-zabbix.svg)](https://github.com/grafana/grafana-zabbix/releases)
[![Change Log](https://img.shields.io/badge/change-log-blue.svg?style=flat)](https://github.com/grafana/grafana-zabbix/blob/main/CHANGELOG.md)
[![Docs](https://img.shields.io/badge/docs-latest-red.svg?style=flat)](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/)

![Dashboard](https://user-images.githubusercontent.com/4932851/53799185-e1cdc700-3f4a-11e9-9cb4-8330f501b32e.png)

## Features

- Select multiple metrics [by using Regex](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/guides/#multiple-items-on-one-graph)
- Create interactive and reusable dashboards with [template variables](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/guides/templating/)
- Show events on graphs with [Annotations](http://docs.grafana.org/reference/annotations/)
- Display active problems with Triggers panel
- Transform and shape your data with [metric processing functions](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/reference/functions/) (Avg, Median, Min, Max, Multiply, Summarize, Time shift, Alias)
- Find problems faster with [Alerting](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/reference/alerting/) feature
- Mix metrics from multiple data sources in the same dashboard or even graph
- Per user authentication using Bearer tokens, so that Grafana respects the RBAC on Zabbix
- Discover and share [dashboards](https://grafana.com/dashboards) in the official library

See all features overview and dashboards examples at Grafana-Zabbix [Live demo](http://play.grafana-zabbix.org) site.
Visit [plugins page](https://grafana.com/plugins) at [grafana.com](http://grafana.com) and check out available Grafana data sources, panels and [dashboards](https://grafana.com/dashboards?dataSource=alexanderzobnin-zabbix-datasource).

## Installation

Install or upgrade by using `grafana cli` (on older Grafana versions that ship the standalone binary, use `grafana-cli` instead):

```sh
grafana cli plugins install alexanderzobnin-zabbix-app
```

Or see more installation and upgrade options in the [docs](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/#install-the-plugin).

## Getting started

First, [configure](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/configuration/) Zabbix data source. Then you can create your first dashboard with step-by-step [Getting started guide](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/guides/).

## Documentation

- [About](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/)
- [Installation](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/#install-the-plugin)
- [Getting Started](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/guides)
- [Templating](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/guides/templating)
- [Alerting](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/reference/alerting/)
- [Metric processing functions](https://grafana.com/docs/plugins/alexanderzobnin-zabbix-app/latest/reference/functions/)

## Community Resources, Feedback, and Support

- Found a bug? Want a new feature? Feel free to open an [issue](https://github.com/grafana/grafana-zabbix/issues/new).
- Have a question? You also can open issue, but for questions, it would be better to use [Grafana Community](https://community.grafana.com/) portal.
