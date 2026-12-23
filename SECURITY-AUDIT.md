# Security audit — 2026-12-23

Baseline master commit: 6a3dd6a74d28219e37b39aaa1f9a906e68572681. The GitHub tree contains 3,135 tracked node_modules blobs, nine first-party files and a client gitlink at 67092664c4911725f8a857b57e20f16ef1dab148. The gitlink has no .gitmodules configuration or source URL; GitHub could not resolve its commit within this repository. Preserved unchanged. Frontend dependency audit, build and browser tests are blocked until its original source is supplied.

## Dependency findings

npm 11.21.3 / Node 24.24.0, original server package-lock.json with 356 dependency entries: 8 critical, 24 high, 8 moderate and 4 low, total 44 affected-package findings (4 direct, 40 transitive). The numbers include affected parent packages, not distinct CVEs. Exact-version bulk npm advisory comparison of 289 versioned vendored manifests (262 unique package/version pairs) found 29 affected pairs and 72 advisory matches; these overlap the npm audit totals. Four direct packages flagged: body-parser, Express, Mongoose and nodemon. See SECURITY-DEPENDENCIES.md for links and details.

Modernized to Express 5.3.0, Mongoose 9.13.6, CORS 2.8.6 and Helmet 8.3.1 using exact versions and a regenerated npm lockfile. Removed direct body-parser and nodemon (built-in parsers and Node watch mode). Post-change npm audit reported zero findings, 86 dependency entries. Removed all 3,135 tracked node_modules files in the proposed tree, without rewriting history.

## Source changes

- Unauthenticated demo restricted to loopback binding, loopback Host checks and explicitly permitted browser origins. These do not substitute for authentication or authorization. Do not expose publicly.
- Strict 16 KiB request limit, compressed input rejected, JSON/form parsing with no nested URL-encoded input, field/type/length allowlist, strict model validation, validated ObjectIds, sanitized errors and Helmet headers.
- Fixed implicit global controllers, removed obsolete Mongoose callback APIs, handled database startup failure and missing objects, retained the original routes, response envelopes and users collection. Empty movie lists now return HTTP 200 with an empty array. Legacy simple URL-encoded forms still work. MongoDB URI and ports/origins are environment-configurable.
- Added npm and GitHub Actions Dependabot configuration, regression tests and CI with a MongoDB 8 service.

## Secrets and history

Offline detect-secrets scan of baseline vendored and application files and proposed first-party files flagged 567 matches across 305 files, mostly package integrity and SHA metadata. Three Coveralls configurations and a readable-stream Travis configuration matched the exact files from the published debug 2.6.9, debug 3.1.0, sift 7.0.1 and readable-stream 2.3.6 npm archives; removed with node_modules. Additional candidates in dependencies were documentation examples, credential parsing code or test fixtures. Proposed source candidate was a synthetic test ObjectId. No application credential was confirmed; credential activity was not tested. Baseline and two previous reachable commit trees were reviewed; only a historical README blob differed and it contained no common secret pattern. Historical copies of third-party files remain. GitHub-managed Dependabot, code scanning and secret scanning alert endpoints were blocked by the connector. Other refs and deployed services have not been scanned.

## Verification and blockers

Clean npm ci --ignore-scripts passed. Eight local HTTP/schema tests passed; optional real MongoDB integration skipped locally (sandbox cannot start mongod). GitHub workflow will run nine tests including real MongoDB create/read/update/delete against a randomly named test database. Check latest CI before merge. Both npm audit and secret scans are point-in-time results. Frontend is unavailable; no frontend audit or build is claimed. Existing database version, data shape and deployment remain unverified. Add authentication, object-level authorization, HTTPS and abuse controls before any network/shared use. Review PR before merging.
