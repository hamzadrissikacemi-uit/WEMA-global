# WEMA-Global deployment
- `main` = production: https://hamzadrissikacemi-uit.github.io/WEMA-global/
- `preprod` = preview: https://hamzadrissikacemi-uit.github.io/WEMA-global/preprod/
- Push to `preprod` to update preview only. Promote by merging/copying `preprod` into `main`.
- Binary images are stored as base64 text in `assets-src/*.b64` (connector pushes UTF-8 only); the Actions workflow decodes them into `assets/` at deploy time. To update an image, replace its `.b64` file with `base64 -w76 image.jpg > assets-src/image.jpg.b64`.
