# paapi5-nodejs-sdk

Fork mantido do SDK oficial da Amazon Product Advertising API 5.0.

## Stack

- JavaScript (sem TypeScript no source — types em `index.d.ts`)
- Node.js
- Publicado no npm como `@itsmaneka/paapi5-nodejs-sdk`

## O que este fork adiciona

- Suporte a `OffersV2` (ausente no SDK oficial)
- Types TypeScript (`index.d.ts`)
- Manutencao ativa

## Operacoes disponíveis

- `getItems` — buscar produtos por ASIN
- `searchItems` — buscar produtos por keywords
- `getVariations` — variacoes de um produto
- `getBrowseNodes` — categorias
- `getOffers` (OffersV2) — ofertas detalhadas

## Convencoes

- Nao refatorar para TypeScript — o SDK segue a estrutura gerada pelo Swagger/OpenAPI da Amazon
- Alteracoes devem ser retrocompativeis com consumidores existentes (gibipromo, open-tarot-api)
- Versionamento semantico no npm

## Comandos

```bash
npm install          # Instala dependencias
npm publish          # Publica no npm (requer auth)
```
