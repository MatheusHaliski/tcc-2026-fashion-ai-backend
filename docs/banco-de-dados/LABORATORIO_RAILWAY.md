# Laboratório FashionAI na Railway
## 20 exercícios principais e 8 extras

A topologia do laboratório segue os seis serviços do seu projeto. A **API Spring Boot** coordena o fluxo. **MySQL** armazena os registros transacionais. **Cassandra** mantém projeções de timeline e notificações. **Redis** atende cache, cotas, contadores e filas conforme os adaptadores habilitados. **OpenSearch** indexa entidades para busca. O serviço **S3** guarda arquivos e objetos; confirme no painel se o endpoint é de um Railway Bucket ou de outro provedor S3. Os conectores de IA entram como chamadas da API em exercícios extras.

**Como usar.** Comece pelos exercícios locais no computador ou no Codespace. Quando decidir reativar a Railway, faça a parte de plataforma em um projeto ou ambiente isolado chamado `lab-sgbd`, com configurações e dados fictícios. Mantenha `production` como referência para o desenho do laboratório. Os exercícios de escrita, falha, restauração, concorrência e rotação são feitos no laboratório. Ative os serviços por bloco e confira também o consumo de volumes, backups e objetos entre sessões.

**Ponto de partida.** No repositório, consulte `docker-compose.dev.yml` para as imagens locais e os perfis opcionais. Use um banco e volumes de laboratório, confira as portas e faça o Flyway aplicar a versão do aplicativo que você estiver executando. Use mídia local ou MinIO no ensaio. No ambiente Railway, confirme hosts, versões, perfis ativos e a configuração de armazenamento antes de testar. Cassandra, Redis e OpenSearch têm configurações próprias de habilitação. Veja `fai-bootstrap/src/main/resources/application.yml` e `infra/railway/README.md`. O perfil local pode simplificar a segurança de alguns serviços, como OpenSearch. Na Railway use as configurações privadas e autenticadas.

### Dados fictícios que serão reaproveitados

| Grupo | Preparação |
|---|---|
| Contas | Uma pessoa dona de peças, uma pessoa visitante e duas marcas verificadas no ambiente de teste. |
| Lojas | Duas unidades da primeira marca e uma unidade da segunda. Uma galeria recebe as duas primeiras unidades. |
| Peças | Uma peça privada, uma peça pública comum, uma peça com preset de fundo Aura Metamorfose aplicado e uma oferta vencida. Use a API ou a interface para criar o que vai passar pelo fluxo normal. |
| Catálogo | Dois produtos com variações de cor ou SKU, um produto salvo e uma peça negociada que ganha projeção comercial após aceite. |
| Dados operacionais | Dois looks publicados em horários diferentes, uma notificação para cada uma de duas contas, uma imagem pequena e um GLB conhecido do laboratório. |

Registre os IDs dos testes em um arquivo local e use o mesmo identificador de execução em nomes, logs e chaves de objetos de laboratório. Para cada exercício, guarde **o que você previa, a consulta ou ação executada, a evidência e a conclusão**. Os critérios abaixo servem para você conferir o resultado sem receber a solução antecipadamente.

### Roteiro de 20 exercícios

#### 01. Inventário dos seis serviços · Railway

**Prática.** Desenhe o fluxo de uma leitura do catálogo e o de uma publicação de look, indicando quem chama cada serviço. No painel **Architecture**, identifique os seis serviços e registre região, imagem ou versão, volume, exposição de rede e dependências. Classifique cada camada como registro transacional, cache, projeção, índice de busca ou armazenamento de objeto.

**Concluído quando** o mapa explicar, para os seis serviços, o que pode ser reconstruído e o que exige recuperação de backup. Assinale que a disponibilidade de uma integração precisa ser confirmada na API mesmo quando o serviço aparece no painel.

#### 02. Ambiente isolado e referências de variáveis · Railway

**Prática.** Prepare `lab-sgbd` com API e MySQL primeiro. Use **Environments** e referências de variáveis entre serviços para apontar a API ao MySQL desse ambiente. Consulte as variáveis do repositório e separe host interno, porta, nome do banco, credencial da aplicação e finalidade da credencial de backup. Compare o que pode ser compartilhado entre serviços com o que precisa ser próprio de cada ambiente.

**Concluído quando** o diagrama e `SELECT DATABASE(), VERSION(), UTC_TIMESTAMP();` identificarem o alvo de laboratório e a API passar no teste de conectividade. Registre os nomes das variáveis e a origem de cada referência.

#### 03. Rede privada, TLS e acesso de menor privilégio · Railway e MySQL

**Prática.** Use DNS privado `*.railway.internal` a partir da API ou de um serviço cliente do laboratório. Faça uma sessão com [Railway SSH](https://docs.railway.com/cli/ssh), selecionando explicitamente o projeto, o ambiente e o serviço. Compare permissões das contas da aplicação e do backup com `SHOW GRANTS FOR CURRENT_USER;` e confira o TLS do MySQL com `SHOW SESSION STATUS LIKE 'Ssl_cipher';`. Valide as permissões no schema de laboratório.

**Concluído quando** a API conseguir consultar suas tabelas por rede privada, e a conta de backup conseguir ler um registro sintético com a escrita recusada. No relatório, explique por que executar um cliente no seu computador com variáveis injetadas pela CLI não equivale a estar dentro da rede privada.

#### 04. Modelo relacional do Marketplace · MySQL

**Prática.** Use `SHOW CREATE TABLE`, `SHOW INDEX` e `information_schema` para reconstruir o relacionamento entre `brands`, `physical_stores`, `marketplace_maps`, `wardrobe_items`, `catalog_products`, `marketplace_negotiations` e `saved_catalog_products`. Diferencie `wardrobe_items.catalog_product_id`, que identifica a origem da peça, de `catalog_products.managed_wardrobe_item_id`, que aponta para a peça que originou um anúncio comercial.

**Concluído quando** seu diagrama indicar as chaves, a cardinalidade e o caminho de uma peça desde o Closet até a publicação na loja.

#### 05. Consultas de catálogo e consistência de moeda · MySQL + API

**Prática.** Monte uma consulta paginada por loja com peça, marca, validade, visibilidade comercial e status de Aura Metamorfose. Compare com a interface ou com `GET /api/marketplace/pieces?store=<id>`. Inclua peças sem preço e, em uma fixture auxiliar se a interface não expuser a moeda, valores BRL e USD. Calcule médias por moeda e compare com o preço médio da loja.

**Concluído quando** a oferta vencida sair da listagem pública, a peça exclusiva for identificada pelo preset e os valores em moedas diferentes forem agregados separadamente. Mostre como testou a ordenação estável quando duas peças têm o mesmo nome.

#### 06. Índices e planos de execução · MySQL + Railway Metrics

**Prática.** Escolha uma consulta de filtro por loja, validade ou status. Colete `EXPLAIN` e, para um `SELECT` de laboratório, `EXPLAIN ANALYZE`. Use um volume sintético suficiente para distinguir os planos e compare com um índice candidato em uma tabela ou schema descartável. Registre cardinalidade aproximada, linhas examinadas, tempo e custo de manutenção do índice.

**Concluído quando** você justificar a ordem das colunas do índice pelo filtro e pela ordenação. Compare uma janela de CPU e memória no painel **Metrics** e explique o que pode ser atribuído ao teste.

#### 07. Transações, rollback e idempotência · MySQL

**Prática.** Em tabelas transacionais de laboratório, reproduza uma operação com duas escritas, como registrar um favorito e gravar seu evento de auditoria. Faça uma execução com falha induzida antes do commit e outra bem-sucedida. Depois, use o favorito real do catálogo na API ou interface e repita a operação para a mesma conta e produto.

**Concluído quando** a falha deixar zero alterações parciais, a repetição produzir um único favorito e uma segunda conta continuar com seu conjunto independente. Separe o teste de atomicidade na tabela de laboratório da garantia de idempotência que você observou no aplicativo.

#### 08. Concorrência e vencimento de uma proposta · MySQL + API

**Prática.** Crie uma proposta para uma peça fictícia. Compare o estado antes e depois do aceite na API, em `marketplace_negotiations`, no Closet e no catálogo. Envie duas decisões com a mesma versão usando contas de teste autorizadas. Depois, aguarde ou simule o vencimento apenas no laboratório e compare os estados de anúncio, titularidade e histórico.

**Concluído quando** você explicar o papel da versão do acordo, a decisão que prevaleceu e por que uma edição com versão antiga deve falhar. A projeção comercial deve aparecer só após o aceite e deixar de aparecer quando a oferta vencer.

#### 09. Flyway, pre-deploy e healthcheck · Railway

**Prática.** Crie uma migration pequena em uma revisão de laboratório e escolha um único responsável pela execução. Pode ser o Flyway na inicialização ou um **Pre-deploy Command** dedicado com o executor configurado para acessar MySQL por rede privada. Consulte `flyway_schema_history` antes e depois. Configure o healthcheck da API em um endpoint que responda sem credencial e reproduza, em staging, um deploy que falha nesse teste.

**Concluído quando** você demonstrar que a migration foi aplicada uma vez, que o deploy recusado não substituiu uma versão saudável se houver uma implantação anterior elegível, e que o pre-deploy executa em um container separado sem volume anexado. Explique também por que o healthcheck do deploy não substitui monitoramento contínuo.

#### 10. Volume, backup e restauração verificável · Railway + MySQL

**Prática.** Faça um backup de volume do MySQL de laboratório pelo painel e um dump lógico dos dados fictícios com a conta apropriada. Registre horário, tamanho e o último registro conhecido. Exercite a recuperação usando um serviço/volume descartável ou um laboratório separado. Se usar a restauração nativa, confira no painel qual volume é substituído ou montado antes de confirmar.

**Concluído quando** consultas ao banco restaurado confirmarem registros e chaves esperados. Meça **RPO observado** (o intervalo de dados que não voltou) e **RTO observado** (o tempo até a leitura voltar). Separe backup de volume, dump lógico e estratégia de recuperação.

#### 11. Cache hit, cache miss e chave correta · Redis + API

**Prática.** Leia `RenderCachePort`, `HypeCache` e `RedisAdapters`. Escolha um fluxo que use efetivamente o cache na sua revisão. Faça uma leitura fria e duas quentes, acompanhando o tempo, a presença da chave de laboratório e o TTL. Compare dois filtros, tamanhos ou visibilidades diferentes e verifique se cada variação mantém sua identidade.

**Concluído quando** você apresentar a evidência de miss e hit, a diferença de tempo e as dimensões que precisariam entrar na chave. Identifique o que acontece se o Redis estiver desligado por configuração.

#### 12. TTL e invalidação após edição · Redis + MySQL

**Prática.** Em uma chave descartável e permitida pela ACL do laboratório, guarde uma projeção de teste com TTL curto. Edite o registro SQL e compare a leitura antes da invalidação, depois da invalidação e após a expiração natural. Faça uma segunda variação com uma chave versionada. Compare a consistência percebida e a quantidade de leituras ao MySQL.

**Concluído quando** você descrever quanto tempo o dado pôde ficar desatualizado, descobrir em que ponto a invalidação após commit entra no fluxo e propor o TTL adequado para uma peça pública e para uma permissão de acesso. Valide autorização na camada que serve a resposta em ambas as variações.

#### 13. Timeline e notificações por partição · Cassandra + API

**Prática.** Consulte o schema CQL do projeto. Publique dois looks e acompanhe, com uma conta seguidora fictícia, `fashionai_feed.timeline_by_user`. Crie também um caso que gere notificação e compare `notifications_by_user` com o registro da aplicação. Use o `user_id` como chave de partição. Em uma tabela de laboratório, reduza o TTL para observar o desaparecimento da projeção em minutos.

**Concluído quando** você mostrar a ordenação por timestamp, o isolamento de duas contas e a expiração de uma projeção com o registro transacional preservado. Compare com os TTLs padrão do esquema, de 90 dias para timeline e 30 dias para notificações.

#### 14. Modelagem CQL orientada à consulta · Cassandra

**Prática.** Acrescente uma tabela de teste para consultar timeline por usuário e mês, com um bucket temporal na chave de partição e ordenação cronológica dentro dela. Compare consultas para um mês e para meses adjacentes. Teste dois eventos com a mesma data e reenvie um deles com a mesma chave primária.

**Concluído quando** você justificar os componentes da chave, demonstrar o reenvio sem duplicata e explicar o custo de consultar múltiplas partições versus manter todo o histórico em uma única partição de um usuário intenso.

#### 15. Busca indexada e privacidade · OpenSearch + MySQL

**Prática.** Confira em `ProjectionService` quais dados entram nos índices de peças e looks. Publique um registro fictício, pesquise termos com diferenças de caixa e acentuação e compare o resultado do índice com a busca da API. Torne o registro privado e acompanhe a remoção ou filtragem. Identifique que casos consultam o índice e que casos continuam usando a pesquisa SQL.

**Concluído quando** você descrever a diferença entre um documento encontrado pelo índice e um resultado autorizado para o visitante. Guarde evidências de que o resultado privado não é servido pela API e anote o tempo entre a alteração e a atualização observada.

#### 16. Falha controlada e comportamento degradado · Railway + API

**Prática.** Repita a mesma rota antes, durante e após parar somente o OpenSearch de laboratório. Observe **Deploy Logs**, **HTTP Logs**, **Metrics** e, quando disponíveis, logs de DNS/rede. Depois faça o experimento separadamente com Redis ou Cassandra. Use dados sintéticos e continue acompanhando a API enquanto mede.

**Concluído quando** sua tabela distinguir sucesso com fallback, lentidão, erro explícito e integração indisponível. Classifique por rota, com latência e códigos HTTP, e diferencie um serviço desabilitado por perfil de um serviço habilitado com conexão caída.

#### 17. Objeto privado e referência no banco · S3 + API + MySQL

**Prática.** Use um bucket privado de laboratório ou um Railway Bucket dedicado. Envie uma imagem pequena e um GLB de teste, registre tamanho, tipo de conteúdo, checksum calculado localmente e chave do objeto. Rastreie a referência do catálogo ou da peça no MySQL e teste a entrega pela API conforme a configuração do projeto. Valide a resposta quando um objeto de teste estiver ausente, usando uma referência sintética com chave inexistente.

**Concluído quando** você demonstrar o encadeamento registro → chave → objeto → entrega, sem expor o bucket. Explique a diferença entre arquivo guardado, metadados no SQL e conteúdo buscável no OpenSearch.

#### 18. Reconciliação sem duplicação · Railway Cron + SQL e NoSQL

**Prática.** Prepare um comando de laboratório que compare uma pequena amostra elegível do MySQL com os IDs disponíveis no OpenSearch ou na timeline Cassandra. Comece em modo somente relatório. Configure o comando como **Cron Job** Railway, em UTC, com intervalo suportado, limites de tempo e término com código de saída. Crie uma ausência apenas na projeção de laboratório. Rode a correção duas vezes.

**Concluído quando** a primeira passagem detectar a divergência, a correção recuperar apenas o registro elegível e a segunda não duplicar resultados. Para Cassandra, documente o recorte de retenção para evitar reprojetar históricos expirados. Inclua horário programado e links ou identificadores dos logs das execuções.

#### 19. Perfil de custo e capacidade · Railway Metrics e Usage

**Prática.** Em janelas curtas, compare API + MySQL com API + serviços complementares ativos. Identifique uso de CPU, memória, egress, volume e backup no painel ou por `railway usage`. Coloque limites de recursos adequados ao laboratório e registre o efeito de uma réplica e de um perfil de uso por sessões. Inclua custos de armazenamento S3 e de conectores de IA quando forem medidos em sistemas separados.

**Concluído quando** você entregar uma tabela por serviço com janela medida, recurso dominante, uma decisão para reduzir gasto e uma consequência na disponibilidade ou na latência. Compare a sessão ligada com a sessão encerrada e identifique quais itens persistem no consumo.

#### 20. Projeto final — do Closet à recuperação · seis serviços

**Prática.** Monte uma demonstração com peça e mídia fictícias, proposta aceita, publicação de um look, seguidor e notificação. Mostre no MySQL a peça e o negócio, no S3 a mídia, no Redis a existência de uma operação cacheável, no Cassandra a projeção por usuário e no OpenSearch o look ou a peça pública. Use a API como ponto de entrada. Faça a oferta vencer e, em uma rodada separada, simule a perda de uma projeção derivada.

**Concluído quando** você apresentar uma tabela dos seis serviços com evidências, estados esperados e ações de recuperação. Demonstre que a peça volta ao Closet, que a oferta some do canal de venda e que reconstruir a projeção respeita visibilidade. Entregue um roteiro curto para repetir o laboratório, com RPO, RTO e consumo observado.

### 8 exercícios extras

#### E1. Conector de IA com provedor simulado

Rastreie `AiProviderPort`, `GeminiProvider` e `ClaudeProvider`. Modele um caso de análise de peça com resposta fixa, resposta malformada e timeout. Use uma implementação de teste ou mocks. Compare o contrato retornado, o estado de erro e o que a API persiste. **Entrega.** uma matriz de entradas, saídas e efeitos no banco sem chamadas pagas.

#### E2. Cotas, indisponibilidade e custo de IA

Leia `ProviderCircuit` e o adaptador Redis de cotas. Reproduza com stubs timeout, limitação do provedor e sucesso tardio. Verifique em quais casos a cota é consumida ou liberada e registre se a segunda tentativa pode duplicar trabalho ou cobrança. Se decidir validar um provedor real depois, use uma chamada pequena com limite de gasto e variáveis restritas ao laboratório. **Entrega.** contagem de tentativas, estados da cota e comparação entre a métrica interna e a fatura do provedor.

#### E3. S3 no computador e Railway Bucket na nuvem

Faça o mesmo upload pequeno em MinIO local e, quando reativar, em um Railway Bucket de teste. Revise `S3_ENDPOINT`, `S3_BUCKET`, `S3_PATH_STYLE` e `S3_SERVE_THROUGH_API` com base no adaptador e no provedor escolhido. Valide listagem restrita, tipo de conteúdo e integridade. **Entrega.** tabela de diferenças de endpoint, estilo de URL e acesso, mantendo os objetos privados.

#### E4. Entrega temporária e reconciliação de objetos S3

Teste uma URL pré-assinada de laboratório válida e a mesma URL após o vencimento, considerando se o fluxo estudado usa URL assinada para upload ou entrega de mídia. Prepare um relatório que compare referências SQL com chaves de teste para os casos de objeto ausente, referência consistente e objeto órfão. **Entrega.** três casos reproduzíveis, evidência sem a URL assinada completa, e uma regra de remoção proposta em modo de simulação.

#### E5. Contadores e filas no Redis

Crie operações de teste com `HINCRBY` e uma lista para simular `counter:` e `jobs:`, usando apenas chaves sintéticas do laboratório. Compare ordem da lista, reinício do consumidor e reentrega. Observe que o contrato existente de fila mostrado no adaptador publica com `rightPush`. Investigue a implementação do consumidor antes de afirmar garantias de entrega. **Entrega.** evidência do contador sob duas sessões e proposta de deduplicação por ID de job.

#### E6. Cache sob leituras simultâneas

No vencimento de uma chave sintética, dispare várias leituras simultâneas com uma carga pequena. Conte quantas chegam ao armazenamento de origem. Compare o cenário com e sem coalescência de requisições ou TTL com pequena variação aleatória. **Entrega.** gráfico simples ou tabela de p95, quantidade de leituras de origem e risco de expor dados de outra conta por chave insuficiente.

#### E7. Cassandra, TTL e compactação

Em uma tabela descartável, insira lotes pequenos com TTL e observe leituras durante e após uma expiração. Leia as métricas disponíveis e pesquise como tombstones e compactação afetam o custo das consultas. Compare a tabela temporal do exercício 14 com uma partição sem buckets. **Entrega.** evidência da expiração e uma proposta de retenção e compactação, separando comportamento observado de hipóteses.

#### E8. Cassandra, níveis de consistência e réplica

Confirme a topologia e o fator de replicação configurados. Compare os níveis de consistência que fazem sentido em um nó com os de um cenário de três nós. Use um diagrama para o cenário de três nós se quiser evitar custo. **Entrega.** tabela com fator de replicação, respostas mínimas, efeito previsto da falha de um nó e limites das conclusões de um laboratório com réplica única.

### Referências de trabalho

- Repositório, infraestrutura e configuração. [Deploy do FashionAI](../deploy/DEPLOY.md) · [Scripts da Railway](../../infra/railway/README.md) · [Compose local](../../docker-compose.dev.yml)
- Environments, variáveis e rede privada. [Environments](https://docs.railway.com/environments) · [Variables](https://docs.railway.com/variables) · [Private Networking](https://docs.railway.com/networking/private-networking)
- Execução, publicação e armazenamento. [Pre-deploy Commands](https://docs.railway.com/deployments/pre-deploy-command) · [Healthchecks](https://docs.railway.com/deployments/healthchecks) · [Backups de volume](https://docs.railway.com/volumes/backups) · [Railway Buckets](https://docs.railway.com/storage-buckets) · [Cron Jobs](https://docs.railway.com/cron-jobs)
- Observação e cobrança. [Logs](https://docs.railway.com/observability/logs) · [Uso por projeto](https://docs.railway.com/projects/project-usage) · [CLI de uso](https://docs.railway.com/cli/usage)
