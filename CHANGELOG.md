# Changelog for @itsmaneka/paapi5-nodejs-sdk

All notable changes to this project will be documented in this file.

> **📢 Note**: This is an actively maintained fork of the [original paapi5-nodejs-sdk](https://github.com/wusoma/paapi5-nodejs-sdk) which has been without maintenance for years.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!--LATEST=1.2.9-->
<!--ENTRYINSERT-->

## [1.2.9] - 2026-12-20
### Changed
- **CI**: Repository maintenance only; the published code is the same as 1.2.8. The publish workflow now runs the full CI before publishing

## [1.2.8] - 2026-11-30
### 🔒 Security
- **Transitive Dependencies**: Updated transitive dependencies flagged by `npm audit`, including `form-data`, `js-yaml`, `brace-expansion`, `serialize-javascript` and `qs`
	- `npm audit --audit-level=high` now reports no vulnerabilities; consumers resolve `form-data` 2.5.6 and `qs` 6.17.1 through `superagent`
	- Three moderate advisories remain in development-only dependencies (`glob`/`minimatch` via `mocha`); the runtime tree (`npm audit --omit=dev`) is clean
- **NPM Publish Provenance**: Releases are published with `npm publish --provenance`, attested by GitHub OIDC (`id-token: write` granted only to the publish job), and run in the protected `npm-publish` GitHub Environment
- **npm Trusted Publishing**: The publish job authenticates to npm through OIDC (Trusted Publishing) instead of a long-lived `NPM_TOKEN`, with a pinned npm CLI version and dependency install scripts disabled
- **Pinned Actions**: Every GitHub Action in the workflows is pinned to a full commit SHA, enforced by a test

### 🔄 Changed
- **CI Pipeline**: The GitHub Actions workflow now runs on pull requests and on pushes, using Node.js 22 and 24
- **NPM Publishing**: Publishing to npm runs only on pushes to `master`/`main`, after the CI passes, using Node.js 22
- **Single Publish Run**: Merging a pull request no longer triggers the publish job twice
- **Workflow Permissions**: The workflow token is read-only by default; only the publish job can push the release tag

### 🛠️ Fixed
- **Type Definitions**: fixed the `index.d.ts` errors that blocked strict type checking without `skipLibCheck`. The request constructors (`SearchItemsRequest`, `GetItemsRequest`, `GetBrowseNodesRequest`, `GetVariationsRequest`) now return typed instances instead of untyped values, so code that assigns fields outside the documented request shape may need adjusting
- **Typecheck Coverage**: the `typecheck` script now validates the whole `index.d.ts` under strict mode, without `skipLibCheck`, so errors in the type definitions fail the check

### 🆕 Added
- **TypeScript Check**: New `typecheck` script that compiles a TypeScript consumer against `index.d.ts`
- **Public API Tests**: New mocha test covering the public API surface; `npm test` now runs it together with the `typecheck` script

### 📋 Notes
- The public API is unchanged. No changes to the `engines` field.

## [1.2.7] - 2024-06-21
### 🛠️ Fixed
- **Type Definitions**:
	- Corrected `Savings` to `SavingsV2` in TypeScript definitions for consistency
	- Corrected `SavingBasis` to `SavingBasisV2` in TypeScript definitions for consistency
	- Fixed `OfferPriceV2` structure in TypeScript definitions to match API response

## [1.2.6] - 2024-06-20
### 🛠️ Fixed
- **Type Definitions**: Corrected `Bindings` to `Binding` in TypeScript definitions for consistency

## [1.2.5] - 

### 🔄 Changed
- **Package Scope**: Package name changed to `@itsmaneka/paapi5-nodejs-sdk` for better organization and active maintenance
- **Repository**: This is now an actively maintained fork with ongoing support and updates
- **NPM Publishing**: Automated CI/CD pipeline for seamless releases

### 📝 Updated
- **README**: Added notice about this being an enhanced fork of the original unmaintained project
- **Installation**: Updated all installation commands to use the new scoped package name
- **Documentation**: Updated all references to point to the new package location

### 🆕 Added
- **OffersV2 Support**: Complete implementation of the new OffersV2 response format
	- `OffersV2` main model with enhanced offer listings
	- `Money` model for standardized monetary values
	- `DealDetails` model for special deal information (Prime exclusive, time-limited deals, etc.)
	- `SavingBasis` and `SavingsV2` models for enhanced savings calculations
	- `OfferAvailabilityV2`, `OfferConditionV2`, `OfferMerchantInfoV2`, `OfferPriceV2`, and `OfferListingV2` models

### 🔧 Enhanced
- **TypeScript Support**: Added comprehensive TypeScript definitions (`index.d.ts`)
	- Full type coverage for all existing and new models
	- Proper interface definitions for OffersV2 features
	- Backward compatibility with existing code

### 🔒 Security
- **Credential Security**: Removed hardcoded credentials from all sample files
	- All sample files now use environment variables with fallback placeholders
	- Added security warnings and best practices documentation
	- Updated README with security guidelines

### 📚 Documentation
- **Enhanced README**: Updated with OffersV2 usage examples and migration guide
- **API Examples**: Added examples showing both legacy Offers and new OffersV2 usage
- **Security Guidelines**: Added section on credential management best practices

### 🛠️ Infrastructure
- **GitHub Actions**: Added automated CI/CD workflows
	- Automated testing across multiple Node.js versions (14.x, 16.x, 18.x, 20.x)
	- Security auditing and credential scanning
	- Automated NPM publishing on releases
	- TypeScript compatibility validation

### 🧹 Maintenance
- **Package.json**: Updated package metadata and dependencies
- **Repository**: Updated repository URLs and metadata

### 🔄 Migration Guide
If you're upgrading from v1.1.0 or earlier:

1. **OffersV2 is additive**: Your existing code using `Offers` will continue to work
2. **New Resources**: You can now request `OffersV2.Listings.Price` for enhanced data
3. **Environment Variables**: Update your credential management to use environment variables:
	 ```javascript
	 defaultClient.accessKey = process.env.PA_API_ACCESS_KEY;
	 defaultClient.secretKey = process.env.PA_API_SECRET_KEY;
	 ```

### 📋 Breaking Changes
- None. This release is fully backward compatible.

### ⚠️ Deprecation Notices
- While legacy `Offers` model is still supported, we recommend migrating to `OffersV2` for new implementations to take advantage of enhanced deal information and more detailed pricing data.

---
 
## [1.0.0] - Initial Release
* Initial Version of Product Advertising API 5.0 NodeJS SDK