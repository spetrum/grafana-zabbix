import { test, expect } from '@grafana/plugin-e2e';
for (const mode of ['default', 'auto', 'manual']) {
  test('flex check ' + mode, async ({ readProvisionedDashboard, gotoDashboardPage, page }) => {
    const dashboard = await readProvisionedDashboard({ fileName: mode + '.json' });
    const mockProblem = {
      eventid: '1001',
      name: 'Disk usage above threshold (production volume)',
      severity: '4',
      priority: '4',
      value: '1',
      acknowledged: '0',
      host: 'server-01',
      timestamp: 1797228000,
      tags: [],
      acknowledges: [],
    };
    await page.route('**/api/ds/query**', (route) =>
      route.fulfill({
        json: {
          results: {
            A: {
              status: 200,
              frames: [
                {
                  schema: { refId: 'A', fields: [{ name: 'Problem', type: 'other' }] },
                  data: { values: [[mockProblem]] },
                },
              ],
            },
          },
        },
      })
    );
    page.on('pageerror', (e) => console.log(e.message.slice(0, 125)));
    await gotoDashboardPage({
      ...dashboard,
      queryParams: new URLSearchParams({ kiosk: 'true', theme: mode === 'auto' ? 'light' : 'dark' }),
    });
    const table = page.locator('.panel-problems table.react-table-v8');
    await expect(table).toBeVisible({ timeout: 12000 });
    await expect(table.getByText(mockProblem.name)).toBeVisible();
    for (const width of [1366, 1920, 2560, 3840, 640, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await expect.poll(async () => table.evaluate((t) => t.parentElement!.clientWidth)).toBeGreaterThan(300);
      await expect
        .poll(async () => table.evaluate((t) => Math.abs(t.parentElement!.clientWidth - window.innerWidth)))
        .toBeLessThan(115);
      const sizes = await table.evaluate((t) => {
        const columns = [...t.querySelectorAll('th')];
        const problem = columns.findIndex((c) => c.textContent?.includes('Problem'));
        const cells = [...t.querySelectorAll('tbody tr:first-child td')];
        return {
          wrapper: t.parentElement!.clientWidth,
          table: t.getBoundingClientRect().width,
          host: columns[0].getBoundingClientRect().width,
          problem: columns[problem].getBoundingClientRect().width,
          cell: cells[problem].getBoundingClientRect().width,
          manual: columns[problem].style.width,
          min: t.style.minWidth,
          overflow: t.parentElement!.scrollWidth > t.parentElement!.clientWidth,
        };
      });
      console.log(mode, width, JSON.stringify(sizes));
      if (mode === 'manual') {
        expect(sizes.manual).toBe('700px');
        continue;
      }
      expect(sizes.host).toBeCloseTo(175, 0);
      expect(sizes.problem).toBeCloseTo(Math.max(200, sizes.wrapper - (parseInt(sizes.min) - 200)), 0);
      expect(sizes.cell).toBe(sizes.problem);
      expect(sizes.table).toBe(Math.max(parseInt(sizes.min), sizes.wrapper));
      expect(sizes.overflow).toBe(width === 640);
    }
    if (mode !== 'manual') {
      const host = table.getByRole('columnheader', { name: /^Host/ });
      const problem = table.getByRole('columnheader', { name: /^Problem/ });
      const before = await problem.evaluate((el) => el.getBoundingClientRect().width);
      const drag = await host.locator('.resizer').boundingBox();
      if (!drag) throw new Error('Host resize handle missing');
      await page.mouse.move(drag.x + 2, drag.y + 5);
      await page.mouse.down();
      await page.mouse.move(drag.x + 42, drag.y + 5, { steps: 5 });
      await page.mouse.up();
      await expect.poll(() => host.evaluate((el) => el.getBoundingClientRect().width)).toBeCloseTo(215, 0);
      await expect.poll(() => problem.evaluate((el) => el.getBoundingClientRect().width)).toBeCloseTo(before - 40, 0);
      const overflow = await table
        .locator('tbody tr:first-child td')
        .evaluateAll((cells) => cells.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.textContent));
      expect(overflow).toEqual([]);
    }
  });
}

for (const mode of ['all', 'many']) {
  test('automatic widths with long values: ' + mode, async ({ readProvisionedDashboard, gotoDashboardPage, page }) => {
    const dashboard = await readProvisionedDashboard({ fileName: mode + '.json' });
    const host = 'MON-PROD-01.porto-alegre.datacenter.exemplo.local';
    const label = 'NOC-Infraestrutura-' + 'ABCD'.repeat(13);
    const name =
      'Indisponibilidade no link principal da unidade de Porto Alegre após três tentativas consecutivas. Verificar a conexão e a rota de contingência. ' +
      'AZ90'.repeat(20);
    const p = {
      eventid: '222',
      name,
      severity: '4',
      priority: '4',
      value: '1',
      acknowledged: '0',
      host,
      hostTechName: host,
      hostIp: '2001:db8:1234:5678:90ab:cdef:1234:5678',
      groups: [{ name: 'Servidores Linux' }, { name: 'Infraestrutura virtualizada' }],
      proxy: 'proxy-porto-alegre-01',
      opdata: 'Latência acima do normal: 820ms / 40ms. Código ' + label,
      timestamp: 1797228000,
      tags: [
        { tag: 'Equipe', value: label },
        { tag: 'Site', value: 'Porto Alegre' },
      ],
      acknowledges: [],
      datasource: 'Servidor de monitoramento regional',
    };
    const rows = [p, { ...p, eventid: '223', host: 'server-02', name: 'Perda de pacotes', tags: [], value: '0' }];
    await page.route('**/api/ds/query**', (r) =>
      r.fulfill({
        json: {
          results: {
            A: {
              status: 200,
              frames: [
                { schema: { refId: 'A', fields: [{ name: 'Problem', type: 'other' }] }, data: { values: [rows] } },
              ],
            },
          },
        },
      })
    );
    await gotoDashboardPage({
      ...dashboard,
      queryParams: new URLSearchParams({ kiosk: 'true', theme: mode === 'all' ? 'dark' : 'light' }),
    });
    const table = page.locator('.panel-problems table.zbx-auto-columns');
    await expect(table).toBeVisible({ timeout: 12000 });
    await expect(table.locator('.problem-description').filter({ hasText: name })).toHaveText(name);
    await expect(table.locator('td.problem-tags .zbx-tag').first()).toContainText(label);
    await expect(table.locator('.resizer')).toHaveCount(0);
    for (const width of [1366, 1920, 2560, 3840, 640, 1280]) {
      await page.setViewportSize({ width, height: 930 });
      await expect
        .poll(() => table.evaluate((t) => Math.abs(t.parentElement!.clientWidth - window.innerWidth)))
        .toBeLessThan(115);
      const result = await table.evaluate((t) => {
        const h = Array.from(t.querySelectorAll('thead th'));
        const body = t.querySelectorAll('tbody tr');
        const bad: string[] = [];
        const cells = t.querySelectorAll<HTMLElement>('th,td');
        for (const cell of cells) {
          const rect = cell.getBoundingClientRect();
          const walker = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
          let node = walker.nextNode();
          while (node) {
            if (node.textContent?.trim()) {
              const range = document.createRange();
              range.selectNodeContents(node);
              for (const box of range.getClientRects()) {
                if (
                  box.left < rect.left - 1 ||
                  box.right > rect.right + 1 ||
                  box.top < rect.top - 1 ||
                  box.bottom > rect.bottom + 1
                )
                  bad.push(node.textContent.slice(0, 24));
              }
            }
            node = walker.nextNode();
          }
          for (const el of [cell, ...cell.querySelectorAll<HTMLElement>('*')]) {
            if (el.clientWidth > 0 && (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1))
              bad.push(el.tagName + ':' + el.className + ' ' + el.textContent?.slice(0, 20));
          }
        }
        return {
          wrapper: t.parentElement!.clientWidth,
          table: t.getBoundingClientRect().width,
          cols: h.length,
          host: h[0].getBoundingClientRect().width,
          problem: h.find((el) => el.textContent?.startsWith('Problem'))!.getBoundingClientRect().width,
          heights: [...body].map((r) => r.clientHeight),
          bad,
        };
      });
      console.log(mode, width, JSON.stringify(result));
      if (process.env.FLEX_SCREENSHOTS && width === 1920) await page.screenshot({ path: '../' + mode + '.png' });
      expect(result.bad).toEqual([]);
      expect(result.table).toBeGreaterThanOrEqual(result.wrapper - 1);
      expect(result.problem).toBeGreaterThanOrEqual(200);
      if (mode === 'all' && width >= 1280) expect(result.table).toBeLessThanOrEqual(result.wrapper + 1);
      if (mode === 'many') expect(result.cols).toBeGreaterThan(15);
    }
  });
}
