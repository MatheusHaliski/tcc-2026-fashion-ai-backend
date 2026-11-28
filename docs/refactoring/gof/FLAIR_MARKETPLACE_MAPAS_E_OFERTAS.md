# Galerias e ofertas em lojas físicas

## Fontes verificadas em 28/11/2026

| País | Shopping | Outlet |
| --- | --- | --- |
| Brasil | [Mapa do MorumbiShopping](https://www.morumbishopping.com.br/o-shopping/mapa/), [diretório com pavimentos](https://www.morumbishopping.com.br/lojas/) e [mapa do BH Shopping](https://www.bhshopping.com.br/o-shopping/mapa/) | [Catarina Fashion Outlet](https://catarinafashionoutlet.com.br/lojas) e [Outlet Premium SP](https://outletpremium.com.br/br/sao-paulo/), com diretório e horários |
| EUA | [Mall of America](https://www.mallofamerica.com/directory) e [Fashion Show Las Vegas](https://www.fslv.com/en/map/) usam Mappedin. [Aventura Mall](https://aventuramall.com/aventura-mall-map/) usa RoveIQ e tem um [diretório de lojas](https://aventuramall.com/shops/) | [Tanger Deer Park](https://www.tanger.com/deerpark/map) usa Mappedin. Os endereços oficiais de Sawgrass Mills e Woodbury Common responderam HTTP 406 nesta consulta |

Começar com MorumbiShopping, Catarina, Mall of America e Tanger Deer Park. Pedir ao operador a planta autorizada em SVG, GeoJSON ou imagem, a lista de unidades e pavimentos e os termos de uso dos dados. A documentação do Mappedin descreve como capturar o clique em uma unidade. A integração precisa associar o identificador externo da unidade ao `storeId` que abre `/flair/lojas/{id}`. [SDK Mappedin](https://developer.mappedin.com/web-sdk/interactivity)

O OpenStreetMap pode complementar os locais que já têm geometria interna e níveis verificados. Avaliar a cobertura de cada local e cumprir as condições de atribuição e ODbL. Para localização exterior, usar um serviço oficial de incorporação ou coordenadas obtidas por uma fonte autorizada. [OSM indoor](https://wiki.openstreetmap.org/wiki/Simple_Indoor_Tagging) · [Licença ODbL](https://www.openstreetmap.org/copyright) · [Google Maps Embed](https://developers.google.com/maps/documentation/embed/embedding-map)

## Dados do mapa

| Registro | Campos fundamentais |
| --- | --- |
| Galeria | Operador, identificador estável do provedor, nome, tipo, país, endereço, fuso IANA, fonte, autorização, atribuição, revisão e data de verificação |
| Pavimento | ID externo, posição na ordem, rótulo e imagem/contorno autorizado com dimensão de referência |
| Unidade | ID externo, código da sala, pavimento, vínculo com a loja, ponto normalizado e polígono quando disponível. Registrar a vigência da ocupação para manter o histórico quando a loja muda |
| Localização exterior | Latitude/longitude, fonte e precisão, separadas dos pontos internos da planta |
| Horário | Horários semanais com fuso, exceções por feriado e indicação de fonte. O texto fornecido pelo operador já pode ser importado |

Uma peça exclusiva tem um preset de fundo Aura Metamorfose aplicado. O catálogo, a Vitrine e as Galerias usam o mesmo status derivado dessa configuração.

A Galeria já aceita imagens e pontos normalizados do catálogo. Quando a planta está ausente, o mapa indica que é esquemático. Uma loja sem coordenadas não recebe posição fictícia em uma planta. O conjunto de dados atual ainda precisa de plantas autorizadas e identificação por pavimento antes de representar os empreendimentos acima.

## Guarda-roupa, catálogo e negociação

`wardrobe_items` guarda a peça, a posse, a mídia, a preferência de vencimento e a referência ao acordo vigente. `CatalogProduct` e `CatalogVariant` representam a identidade comercial e as variantes. `wardrobe_items.catalog_product_id` continua representando a origem da peça. A projeção comercial criada no aceite usa a referência inversa `catalog_products.managed_wardrobe_item_id`.

A oferta local precisa de `store_id`, produto, variante opcional, preço e moeda, início e fim da vigência, disponibilidade, posição editorial na vitrine, revisão e data da última confirmação. Uma quantidade ausente significa que o estoque é desconhecido. Quantidade zero significa esgotado. A associação atual de uma peça a uma loja cobre uma publicação por unidade. Para oferecer o mesmo SKU em várias unidades, criar uma relação comercial por loja e produto/variante. As tabelas de resgate em FAI Points já existentes vinculam ofertas ao vendedor institucional.

A negociação deve identificar quem propôs, quem recebe, o acordo e sua versão, a unidade autorizada, o estado, a vigência e a moeda. A publicação precisa ser atômica com o aceite e privada após o vencimento. Guardar o arquivamento do anúncio em um campo comercial evita usar a exclusão da peça. Somar valores comerciais apenas na mesma moeda. Manter separado o valor do acordo em FAI Points.

Favorito, desejo, posse física declarada, prova virtual e compra verificada são vínculos distintos. Reaproveitar os Salvos, desejos do Acervo e passaporte de peça. A exposição da posse exige consentimento. Uma compra verificada precisa de evidência da integração da loja. A entrada no closet, mesmo a partir do catálogo, não comprova compra.

Cobertura prioritária: duas unidades com condições diferentes para a mesma variante, moedas diferentes, proposta rejeitada ou vencida em todos os canais, acordos históricos com a mesma data, troca de ocupação de unidade, favoritos estritamente privados e abertura de uma unidade por teclado.
