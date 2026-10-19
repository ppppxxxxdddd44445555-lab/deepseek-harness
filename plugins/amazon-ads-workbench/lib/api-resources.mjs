// Protocol names extracted from Amazon official OpenAPI on 2026-10-18.
export const resources = {
  "campaigns": {
    "path": "/sp/campaigns",
    "media": "application/vnd.spCampaign.v3+json",
    "listMedia": "application/vnd.spCampaign.v3+json",
    "key": "campaigns",
    "listKey": "campaigns",
    "idField": "campaignId",
    "deleteKey": "campaignIdFilter"
  },
  "adGroups": {
    "path": "/sp/adGroups",
    "media": "application/vnd.spAdGroup.v3+json",
    "listMedia": "application/vnd.spAdGroup.v3+json",
    "key": "adGroups",
    "listKey": "adGroups",
    "idField": "adGroupId",
    "deleteKey": "adGroupIdFilter"
  },
  "keywords": {
    "path": "/sp/keywords",
    "media": "application/vnd.spKeyword.v3+json",
    "listMedia": "application/vnd.spKeyword.v3+json",
    "key": "keywords",
    "listKey": "keywords",
    "idField": "keywordId",
    "deleteKey": "keywordIdFilter"
  },
  "targets": {
    "path": "/sp/targets",
    "media": "application/vnd.spTargetingClause.v3+json",
    "listMedia": "application/vnd.spTargetingClause.v3+json",
    "key": "targetingClauses",
    "listKey": "targetingClauses",
    "idField": "targetId",
    "deleteKey": "targetIdFilter"
  },
  "productAds": {
    "path": "/sp/productAds",
    "media": "application/vnd.spProductAd.v3+json",
    "listMedia": "application/vnd.spProductAd.v3+json",
    "key": "productAds",
    "listKey": "productAds",
    "idField": "adId",
    "deleteKey": "adIdFilter"
  },
  "negativeKeywords": {
    "path": "/sp/negativeKeywords",
    "media": "application/vnd.spNegativeKeyword.v3+json",
    "listMedia": "application/vnd.spNegativeKeyword.v3+json",
    "key": "negativeKeywords",
    "listKey": "negativeKeywords",
    "idField": "keywordId",
    "deleteKey": "negativeKeywordIdFilter"
  },
  "campaignNegativeKeywords": {
    "path": "/sp/campaignNegativeKeywords",
    "media": "application/vnd.spCampaignNegativeKeyword.v3+json",
    "listMedia": "application/vnd.spCampaignNegativeKeyword.v3+json",
    "key": "campaignNegativeKeywords",
    "listKey": "campaignNegativeKeywords",
    "idField": "keywordId",
    "deleteKey": "campaignNegativeKeywordIdFilter"
  },
  "negativeTargets": {
    "path": "/sp/negativeTargets",
    "media": "application/vnd.spNegativeTargetingClause.v3+json",
    "listMedia": "application/vnd.spNegativeTargetingClause.v3+json",
    "key": "negativeTargetingClauses",
    "listKey": "negativeTargetingClauses",
    "idField": "targetId",
    "deleteKey": "negativeTargetIdFilter"
  },
  "campaignNegativeTargets": {
    "path": "/sp/campaignNegativeTargets",
    "media": "application/vnd.spCampaignNegativeTargetingClause.v3+json",
    "listMedia": "application/vnd.spCampaignNegativeTargetingClause.v3+json",
    "key": "campaignNegativeTargetingClauses",
    "listKey": "campaignNegativeTargetingClauses",
    "idField": "targetId",
    "deleteKey": "campaignNegativeTargetIdFilter"
  },
  "portfolios": {
    "path": "/portfolios",
    "media": "application/vnd.spPortfolio.v3+json",
    "listMedia": "application/vnd.spPortfolio.v3+json",
    "key": "portfolios",
    "listKey": "portfolios",
    "idField": "portfolioId",
    "deleteKey": null
  }
};
