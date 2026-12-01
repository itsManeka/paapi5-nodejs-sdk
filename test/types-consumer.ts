/// <reference path="../index.d.ts" />
// Consumidor compilado pelo `npm run typecheck`: usa os tipos publicos como um projeto
// CommonJS com esModuleInterop. Remover ou renomear um tipo/export usado aqui quebra o typecheck.
import ProductAdvertisingAPIv1 from '@itsmaneka/paapi5-nodejs-sdk';
import type {
  ApiClientConfig,
  OffersV2,
  SearchItemsResponse,
} from '@itsmaneka/paapi5-nodejs-sdk';
import { ApiClient, DefaultApi, GetItemsRequest } from '@itsmaneka/paapi5-nodejs-sdk';

const config: ApiClientConfig = { accessKey: 'a', secretKey: 'b', host: 'h', region: 'r' };

const defaultClient = ProductAdvertisingAPIv1.ApiClient.instance;
const client = new ProductAdvertisingAPIv1.ApiClient(config);
const api = new ProductAdvertisingAPIv1.DefaultApi(client);

const request = new ProductAdvertisingAPIv1.SearchItemsRequest();
request.PartnerTag = 'tag-20';
request.Keywords = 'manga';

const namedClient = new ApiClient(config);
const namedApi = new DefaultApi(namedClient);
const getRequest = new GetItemsRequest();
getRequest.ItemIds = ['B000000000'];

const offers: OffersV2 = { Listings: [] };

function onResponse(response: SearchItemsResponse): void {
  void response;
}

export { defaultClient, api, request, offers, onResponse, namedClient, namedApi, getRequest };
