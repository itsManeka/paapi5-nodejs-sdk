'use strict';

// Teste de superficie da API publica (regressao contra 1.2.7).
// Snapshot gerado com: node -e "console.log(JSON.stringify(Object.keys(require('./src/index.js')).sort()))"

const assert = require('node:assert/strict');
const path = require('node:path');

const SDK_PATH = path.join(__dirname, '..', 'src', 'index.js');

function loadSdk() {
  return require(SDK_PATH);
}

const EXPECTED_EXPORT_KEYS = ["ApiClient","Availability","BrowseNode","BrowseNodeAncestor","BrowseNodeChild","BrowseNodeChildren","BrowseNodeInfo","BrowseNodesResult","ByLineInfo","Classifications","Condition","ContentInfo","ContentRating","Contributor","DealDetails","DefaultApi","DeliveryFlag","DimensionBasedAttribute","DurationPrice","ErrorData","ExternalIds","GetBrowseNodesRequest","GetBrowseNodesResource","GetBrowseNodesResponse","GetItemsRequest","GetItemsResource","GetItemsResponse","GetVariationsRequest","GetVariationsResource","GetVariationsResponse","ImageSize","ImageType","Images","Item","ItemIdType","ItemInfo","ItemsResult","LanguageType","Languages","ManufactureInfo","MaxPrice","Merchant","MinPrice","MinReviewsRating","MinSavingPercent","Money","MultiValuedAttribute","OfferAvailability","OfferAvailabilityV2","OfferCondition","OfferConditionV2","OfferCount","OfferDeliveryInfo","OfferListing","OfferListingV2","OfferLoyaltyPoints","OfferMerchantInfo","OfferMerchantInfoV2","OfferPrice","OfferPriceV2","OfferProgramEligibility","OfferPromotion","OfferSavings","OfferShippingCharge","OfferSubCondition","OfferSummary","Offers","OffersV2","PartnerType","Price","ProductAdvertisingAPIClientException","ProductAdvertisingAPIServiceException","ProductInfo","Properties","Refinement","RefinementBin","RentalOfferListing","RentalOffers","SavingBasis","SavingsV2","SearchItemsRequest","SearchItemsResource","SearchItemsResponse","SearchRefinements","SearchResult","SingleBooleanValuedAttribute","SingleIntegerValuedAttribute","SingleStringValuedAttribute","SortBy","TechnicalInfo","TradeInInfo","TradeInPrice","UnitBasedAttribute","VariationAttribute","VariationDimension","VariationSummary","VariationsResult","WebsiteSalesRank"];

describe('superficie da API publica (paapi5-nodejs-sdk)', function () {
  it('exporta exatamente o conjunto de chaves do snapshot da 1.2.7', function () {
    const keys = Object.keys(loadSdk()).sort();
    assert.deepStrictEqual(keys, [...EXPECTED_EXPORT_KEYS].sort());
  });

  it('default import expoe ApiClient, DefaultApi e modelos OffersV2 com a forma do consumidor', function () {
    const sdk = loadSdk();
    assert.equal(typeof sdk.ApiClient, 'function');
    assert.notEqual(sdk.ApiClient.instance, undefined);
    assert.equal(typeof sdk.DefaultApi, 'function');
    const api = new sdk.DefaultApi();
    assert.ok(api instanceof sdk.DefaultApi);
    assert.equal(typeof sdk.OffersV2, 'function');
    assert.equal(typeof sdk.SearchItemsRequest, 'function');
  });

  it('carregar o modulo nao lanca erro e expoe pelo menos uma chave', function () {
    delete require.cache[require.resolve(SDK_PATH)];
    let sdk;
    assert.doesNotThrow(() => {
      sdk = require(SDK_PATH);
    });
    assert.ok(Object.keys(sdk).length >= 1);
  });
});
