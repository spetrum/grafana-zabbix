# Grafana Zabbix · Five IT

Version **6.13.0-flex.2** adds automatic column sizing to the **Zabbix Problems** panel in [Grafana Zabbix](https://github.com/grafana/grafana-zabbix). In the **Table** layout, columns adjust to the panel width as you resize the window or move the dashboard to another monitor. This version is based on [upstream commit 23af246](https://github.com/grafana/grafana-zabbix/commit/23af246d2aa72f90402e89cbfc6c355544f3cc08).

## What changed in the Problems panel

By default, the browser sizes visible columns based on their headers and the data on the current page. Long text wraps across lines, even when a tag or hostname contains no spaces. Rows grow to fit their contents. Column widths may change when new events arrive or you filter the table.

The **Problem** column has a minimum width of 200 px. If the combined minimum widths exceed the panel width, you can scroll horizontally. The **List** layout is unchanged.

### Choosing a column sizing mode

In the panel editor, select the **Table** layout and set the options for your preferred mode.

| Behavior | Auto width for all columns | Auto width for Problem |
| --- | --- | --- |
| Fit all columns to the panel and wrap long text (default) | On | Hidden |
| Let Problem fill the remaining space and resize other columns manually | Off | On |
| Resize all columns manually | Off | Off |

Automatic sizing preserves the widths saved in `resizedColumns`. Turn both options off to restore those widths. In the panel JSON, use `options.autoAllColumns` and `options.autoProblemWidth`. When enabled, `autoAllColumns` takes precedence.

## Installing and testing the Five IT edition

See the [flex.2 guide (in Portuguese)](FLEX.md) for build, installation, testing, and rollback instructions. The Linux x86-64 test build is **unsigned** and uses the same plugin IDs as the official app, data source, and panel. Install only one edition per Grafana instance. The catalog command in the upstream documentation below installs the official plugin and can overwrite the Five IT edition.

The [browser tests](tests/flex/flexlab.spec.ts) use simulated data in Grafana OSS 13.4.0. They cover all three sizing modes, light and dark themes, tables with 8 and 19 columns, and viewport widths from 640 to 3840 px. The Go code for the data source is unchanged from the upstream revision.

## Branches

| Branch | Purpose |
| --- | --- |
| `main` | Tracks `grafana/grafana-zabbix` without local changes |
| `fiveit` | Stable version validated by the Five IT team |
| `develop` | Development and testing before changes reach `fiveit` |

To incorporate an upstream update, sync `main` with the original repository, merge `main` into `develop`, and run the tests before merging `develop` into `fiveit`.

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
