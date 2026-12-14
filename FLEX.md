# Grafana Zabbix 6.13.0-flex.2

This experimental Five IT build for Linux x86-64 was released on December 14, 2026. It uses [upstream commit 23af246](https://github.com/grafana/grafana-zabbix/commit/23af246d2aa72f90402e89cbfc6c355544f3cc08) from December 11, 2026, and keeps the original plugin IDs.

## Choose a column sizing mode

In the **Zabbix Problems** panel editor, select the **Table** layout. **Auto width for all columns** is on by default, including for existing panels that omit `options.autoAllColumns`. You can keep the dashboard JSON and the widths saved in `resizedColumns` as they are.

Two switches control three modes. Turn off **Auto width for all columns** to reveal **Auto width for Problem**.

| Mode | Auto width for all columns | Auto width for Problem |
| --- | --- | --- |
| Fit all columns and wrap long text (default) | On | Hidden |
| Let Problem fill the remaining space, as in flex.1 | Off | On |
| Resize all columns manually, as in the official plugin | Off | Off |

In the default mode, the browser sizes columns based on their headers and the data on the current page. Widths can change when you filter the table, switch pages, or receive new events. Long hostnames and identifiers wrap even if they contain no spaces. Rows grow to fit the text, so you may see fewer events at once. **Problem** has a minimum width of 200 px. If the combined minimum widths exceed the panel width, scroll horizontally to see the remaining columns.

Automatic sizing disables the drag handles and preserves saved widths. When only **Problem** adjusts automatically, you can drag the other column dividers. In manual mode, **Problem** uses the saved width for `name` or a default of 250 px. **Reset columns** clears all saved widths.

These settings apply to the main table. The **List** layout and expanded event details retain their own formatting.

To compare the Five IT branch with the upstream revision, run `git diff 23af246d2aa72f90402e89cbfc6c355544f3cc08 fiveit`. The [browser tests](tests/flex/) cover the table changes. The Go code for the data source is unchanged.

## Test the build on a separate Grafana instance

Use a disposable, self-managed Grafana OSS or Enterprise instance. This build is **unsigned** and uses the same IDs as the official plugin. Install only one edition per instance. Grafana Cloud does not accept this package.

If you already run flex.1 in your test environment, stop Grafana and move the previous plugin folder outside the plugins directory before installing flex.2. Keep the existing configuration if it already allows all three IDs.

### Install on a Linux test VM

1. Check that `uname -m` returns `x86_64`. Export a test dashboard as JSON. Locate the active plugins directory, typically `/var/lib/grafana/plugins` on RPM installations. Check whether the image, provisioning scripts, or preinstallation settings reinstall the official plugin at startup.
2. Stop Grafana on the test VM. Back up the configuration file and move the entire existing plugin folder **outside the plugins directory**. Start with an empty destination to avoid mixing files from different builds.
3. Install the package or your local build.
   - **Linux ZIP** — Verify the SHA-256 checksum and extract the ZIP into the plugins directory. It already contains the top-level `alexanderzobnin-zabbix-app` folder.
   - **Local build** — Create an `alexanderzobnin-zabbix-app` folder in the plugins directory and copy the contents of `dist/` into it.
4. Make sure the Grafana service account can read the files. Set the permissions on `datasource/gpx_zabbix-datasource_linux_amd64` to `0755`. Preserve the installation's access policies and SELinux contexts.
5. Add the three IDs to `allow_loading_unsigned_plugins` in the existing `[plugins]` section of `grafana.ini`. Keep any IDs already listed. The equivalent environment variable is `GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS`.

   ```ini
   [plugins]
   allow_loading_unsigned_plugins = alexanderzobnin-zabbix-app,alexanderzobnin-zabbix-datasource,alexanderzobnin-zabbix-triggers-panel
   ```

6. Start Grafana. On systems using systemd, run `journalctl -u grafana-server -b --no-pager | grep -i zabbix`. Check the three IDs and the plugin version, and look for startup errors. Reload the dashboard with the browser cache bypassed.
7. Select **Save & test** on a test Zabbix data source with read-only access. Import a copy of the dashboard, select the test data source, and check the column sizing settings. Try the sidebar open and closed, kiosk mode, and a narrow window. Save and reopen the copy. Compare the query and returned events with those from the official plugin.

### Roll back

Stop Grafana and move the entire experimental plugin folder outside the plugins directory. Restore the original plugin folder, configuration file, and any provisioning settings you changed. Start Grafana and verify the plugin signature, version, and data source connection. If you edited the original dashboard, restore the exported JSON.

Grafana recommends signed plugins. Limit the unsigned plugin exception to testing. For long-term use, consider contributing the change upstream or maintaining a signed private distribution.

## Validation results

The browser tests ran on Grafana OSS 13.4.0 in Chromium 149, in kiosk mode, with two simulated events. The eight-column table used the dark theme and the default sizing mode. The 19-column table used the light theme with automatic sizing explicitly enabled. All widths below are in CSS pixels. Results depend on the data, font, and visible columns.

| Viewport width | Available panel width | 8-column table width | 19-column table width |
| ---: | ---: | ---: | ---: |
| 640 | 590 | 844 | 1929 |
| 1280 | 1230 | 1230 | 1929 |
| 1366 | 1316 | 1316 | 1929 |
| 1920 | 1870 | 1870 | 1929 |
| 2560 | 2510 | 2510 | 2510 |
| 3840 | 3790 | 3790 | 3790 |

Horizontal scrolling was available when the table exceeded the panel width. Across all 12 combinations, the tests measured text and element boundaries within each cell. All tested text stayed within its cell. The examples included descriptions, hostnames, tags, IPv6 addresses, operational data, and long identifiers without spaces. In the eight-column table, the row with the longest event description ranged from 35 to 255 px in height.

All 691 frontend tests across 37 suites passed, along with type checking, the Go package tests, and six browser tests including Grafana sign-in. The tests also covered a saved width of 700 px in manual mode and resizing **Host** when only **Problem** adjusts automatically. The build completed with stylesheet and bundle size warnings.

**Integration test limitation.** The build environment blocked creation of the Unix socket required by the plugin backend. The Go binary compiled and its unit tests passed. The browser tests used simulated query responses. Verify connectivity, Zabbix authentication, and end-to-end queries against a live test instance.

## Build from source

The flex.2 build used Linux x86-64, Node.js 24, npm 11, Go 1.27.5, Mage 1.17.2, and standard build tools. Check the Go version with `go version`. Run the following commands from the repository root or the extracted source directory.

```bash
go install github.com/magefile/mage@v1.17.2
export PATH="$(go env GOPATH)/bin:$PATH"
npm ci
npm run typecheck
npm run test:ci
go test ./pkg/...
npm run build
mage -v build:backend
```

The output is in `dist/`. Both `fiveit` and `develop` include the flex.2 changes.

### Run the browser tests

Extract a clean copy of Grafana OSS 13.4.0 for Linux x86-64 and install the required browser dependencies. Set `GRAFANA_HOME` to the extracted Grafana directory. The test script starts a temporary local instance on port 18344 by default and stops it on exit.

```bash
node_modules/.bin/playwright install chromium
GRAFANA_HOME=/path/to/grafana-13.4.0 bash tests/flex/lab.sh
```

To use an existing Chromium installation, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to the browser executable. The [test fixtures](tests/flex/) include sample data for the automated tests.

[Plugin signatures](https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-sign/) · [Grafana configuration](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#allow_loading_unsigned_plugins) · [Upstream project](https://github.com/grafana/grafana-zabbix) · [Apache License 2.0](LICENSE)
