# Changes to Stylelint Value No Unknown Custom Properties

### 7.0.0

- Updated: peer `stylelint` to `> 18` (breaking)
- Updated: Node.js to `^22.22.2 || ^24.15.0 || >=26.0.0` (breaking)
- Updated: use the PostCSS instance from the Stylelint result
- Updated: dependencies

### 6.1.1 (Jan 21, 2026)

- Remove rogue `console.log` call

### 6.1.0 (Dec 20, 2025)

- Add support for `@property`
- Add support for custom messages
- Fix issues are reported repeatedly

### 6.0.1 (Dec 28, 2023)

- Fix `@import` prelude parsing

### 6.0.0 (Dec 28, 2023)

 - Updated: peer `stylelint` to >=16 (breaking)
 - Removed `false` option, use `null` instead

### 5.0.0 (November 6, 2023)

- Ensure this can work with Stylelint 15 too. (thanks [@alex-e-leon](https://github.com/alex-e-leon)!)
- Updated dependencies to latest versions.
- Breaking: Dropping support for old Node versions.

### 4.0.0 (March 26, 2022)

- Updated to use `postcss-value-parser`.
- Updating to use common plugin layout. (thanks [@jameschensmith](https://github.com/jameschensmith)!) 
- Updating: peer `stylelint` to 14 (major). (thanks [@oscarvz](https://github.com/oscarvz) and [@ronilaukkarinen](https://github.com/ronilaukkarinen)!)
- Updated: Engines to match PostCSS support
- Added resolver to resolve absolute path in `@import` (thanks [@heroandtn3](https://github.com/heroandtn3)!)

### 3.0.0 (May 12, 2020)

- Updated: `postcss-values-parser` to 3.0.4 (major)
- Updated: peer `stylelint` to 10 - 13 (major)
- Updated: Node 10+ compatibility (major)

### 2.0.0 (September 26, 2018)

- Fixed: Options are now configured

### 1.0.0 (September 25, 2018)

- Initial version
