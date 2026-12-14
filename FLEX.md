# Grafana Zabbix 6.13.0-flex.2

Versão experimental de 14/12/2026 para Linux x86-64. A base é a [revisão 23af246 da branch main](https://github.com/grafana/grafana-zabbix/commit/23af246d2aa72f90402e89cbfc6c355544f3cc08) de 11/12/2026. Esta compilação independente mantém os identificadores originais.

## O que muda

Em **Zabbix Problems**, selecione o layout **Table**. A opção **Auto width for all columns** vem ligada por padrão, inclusive nos painéis existentes que ainda não têm a propriedade `options.autoAllColumns`. Não é preciso editar o JSON nem apagar as larguras em `resizedColumns`.

O navegador distribui o espaço de acordo com os cabeçalhos e o conteúdo da página visível. As larguras podem mudar ao filtrar, trocar de página ou receber novos eventos. Textos compridos quebram em várias linhas, inclusive nomes de hosts e identificadores sem espaços. A altura de cada linha acompanha o conteúdo. Isso pode reduzir a quantidade de eventos visíveis de uma só vez. Quando a soma das larguras mínimas supera a largura do painel, use a rolagem horizontal. A coluna Problem tem um mínimo de 200 px.

| Modo | Auto width for all columns | Auto width for Problem |
|---|---|---|
| Ajuste de todas as colunas e quebra de linha | Ligado | Oculto |
| Apenas Problem ocupa o espaço restante, como na flex.1 | Desligado | Ligado |
| Larguras manuais da versão oficial | Desligado | Desligado |

O ajuste de todas as colunas desativa o arraste dos divisores e preserva as larguras salvas. No modo exclusivo de Problem, as demais colunas aceitam arraste. No modo manual, Problem volta a usar o valor salvo para `name` ou a base de 250 px. O botão de redefinição apaga as larguras manuais. A mudança se aplica à grade principal. O layout List e o conteúdo dos detalhes expandidos continuam com a apresentação própria.

Para comparar a versão com a revisão de origem, execute `git diff 23af246d2aa72f90402e89cbfc6c355544f3cc08 fiveit`. Os testes de navegador ficam em `tests/flex`. O código Go permanece o da revisão de origem.

## Testar sem alterar a instalação atual

Use uma instância descartável do Grafana OSS ou Enterprise autogerenciado. A versão é **não assinada**. Os identificadores coincidem com os do plugin oficial, portanto mantenha só uma cópia nessa instância. Não misture os arquivos da distribuição oficial com esta. O Grafana Cloud não aceita este pacote.

Se já instalou a flex.1 no laboratório, guarde a pasta anterior fora do diretório de plugins e instale a pasta completa da flex.2 com o serviço parado. Se os três identificadores já estiverem autorizados, mantenha a configuração existente.

### Instalação em uma VM Linux de homologação

1. Confirme que `uname -m` retorna `x86_64`. Exporte o JSON de um dashboard de teste. Identifique o diretório efetivo de plugins, normalmente `/var/lib/grafana/plugins` nas instalações RPM. Verifique se a imagem, o provisionamento ou a configuração de pré-instalação reinstalam a versão oficial ao iniciar.
2. Pare o Grafana de homologação. Guarde cópias do arquivo de configuração e do diretório inteiro do plugin oficial **fora** do diretório de plugins. Não extraia sobre uma instalação existente.
3. Se estiver usando o pacote Linux da flex.2, confira o SHA-256 e extraia o ZIP dentro do diretório de plugins. Se compilou localmente, copie o conteúdo de `dist/` para uma pasta nova chamada `alexanderzobnin-zabbix-app` dentro do diretório de plugins. A pasta raiz do ZIP já é `alexanderzobnin-zabbix-app`. Garanta leitura pelo usuário do Grafana e permissão de execução 0755 para `datasource/gpx_zabbix-datasource_linux_amd64`. Mantenha as políticas de acesso e os contextos SELinux da instalação.
4. Na seção existente `[plugins]` do grafana.ini de homologação, inclua os três IDs abaixo. Preserve entradas preexistentes na mesma chave. A configuração por variável de ambiente equivalente é `GF_PLUGINS_ALLOW_LOADING_UNSIGNED_PLUGINS`.

```ini
[plugins]
allow_loading_unsigned_plugins = alexanderzobnin-zabbix-app,alexanderzobnin-zabbix-datasource,alexanderzobnin-zabbix-triggers-panel
```

5. Inicie o Grafana. Em instalações com systemd, confira os registros com `journalctl -u grafana-server -b --no-pager | grep -i zabbix`. Verifique os três IDs, a versão e a ausência de erros de inicialização. Recarregue a página sem cache.
6. Use **Save & test** em uma fonte Zabbix de homologação com acesso de leitura. Importe uma cópia do dashboard, selecione a fonte de teste e confira a opção. Teste a largura com a barra lateral aberta e fechada, em modo quiosque e em uma janela estreita. Salve e reabra a cópia. Confirme a mesma consulta e os mesmos eventos da versão oficial.

### Reversão

Pare a instância, mova a pasta experimental inteira para fora do diretório de plugins e restaure a pasta oficial original e o arquivo de configuração guardado. Restaure também as configurações de provisionamento que tiver alterado. Inicie o Grafana e verifique a assinatura, a versão e o funcionamento da fonte. Restaure o JSON exportado se tiver editado o dashboard original.

A Grafana recomenda usar plugins assinados. A exceção acima é para laboratório. Para um uso permanente, avalie a correção no projeto oficial ou um processo de distribuição privada com assinatura e manutenção próprias.

## Validação desta compilação

Testei o Grafana OSS 13.4.0 no Chromium 149, em modo quiosque, com dois eventos simulados. A tabela de oito colunas usou o tema escuro e o ajuste padrão. A de 19 colunas usou o tema claro e a opção explicitamente ligada. As medidas abaixo estão em pixels CSS e dependem dos dados, da fonte e das colunas visíveis.

| Janela | Espaço no painel | Tabela com 8 colunas | Tabela com 19 colunas |
|---:|---:|---:|---:|
| 640 | 590 | 844 | 1929 |
| 1280 | 1230 | 1230 | 1929 |
| 1366 | 1316 | 1316 | 1929 |
| 1920 | 1870 | 1870 | 1929 |
| 2560 | 2510 | 2510 | 2510 |
| 3840 | 3790 | 3790 | 3790 |

Quando a tabela é mais larga que o espaço no painel, há rolagem horizontal. Nas 12 combinações acima, o teste mediu as áreas ocupadas pelo texto e os limites dos elementos dentro das células. Nenhum texto testado ultrapassou os limites da célula. O conjunto de teste incluiu descrições, hosts, tags, IPv6, dados operacionais e identificadores longos sem espaços. A altura da linha do evento mais longo na tabela de oito colunas variou de 35 px a 255 px.

Passaram 691 testes de frontend em 37 suítes, a verificação de tipos, os testes dos pacotes Go e seis testes de navegador, incluindo a autenticação no Grafana. A bateria também verificou o modo manual com 700 px salvos e o redimensionamento de Host no modo exclusivo de Problem. A compilação concluiu com avisos de estilos e de tamanho de pacote.

**Limitação** — O ambiente de compilação bloqueou a criação do socket Unix necessário ao backend do Grafana. O binário Go foi compilado e os testes unitários passaram. As consultas no navegador foram simuladas. A conexão real, a autenticação Zabbix e a operação completa do backend precisam ser verificadas na homologação. O teste de interface não comprova uma integração real.

## Recompilar a partir do ZIP de fontes

Na raiz extraída, use Linux x86-64, Node.js 24, npm 11, Go 1.27.5, Mage 1.17.2 e as ferramentas usuais de compilação. A versão do Go pode ser conferida com `go version`.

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

O resultado fica em `dist/`. As branches `fiveit` e `develop` já incluem as alterações da flex.2. Para reproduzir o teste de interface, descompacte uma distribuição limpa do Grafana OSS 13.4.0 para Linux x86-64, com Chromium e as dependências de navegador disponíveis. O script inicia uma instância local temporária, usa a porta 18344 por padrão e encerra a instância ao sair.

```bash
node_modules/.bin/playwright install chromium
GRAFANA_HOME=/caminho/para/grafana-13.4.0 bash tests/flex/lab.sh
```

Para usar um Chromium já instalado, defina `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o caminho do executável. Os arquivos em tests/flex contêm dados de exemplo para o teste automatizado.

[Assinatura de plugins](https://grafana.com/docs/grafana/latest/administration/plugin-management/plugin-sign/) · [Configuração do Grafana](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#allow_loading_unsigned_plugins) · [Projeto original e licença Apache 2.0](https://github.com/grafana/grafana-zabbix)
