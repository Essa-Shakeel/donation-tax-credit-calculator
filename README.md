# Donation Tax Credit (Canada)

What a charitable donation really costs you after federal and provincial credits.

**Live demo: [essa-shakeel.github.io/donation-tax-credit-calculator/](https://essa-shakeel.github.io/donation-tax-credit-calculator/)**

[![Donation Tax Credit (Canada) screenshot](assets/preview.png)](https://essa-shakeel.github.io/donation-tax-credit-calculator/)

[![tests](https://github.com/Essa-Shakeel/donation-tax-credit-calculator/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/donation-tax-credit-calculator/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #64 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Canadian Tax & Accounts.

## Features

- Federal credit at the lowest rate on the first 200, then the higher rate above it
- Top federal rate on the part of a gift matched to income above the top bracket threshold
- Ontario preset, plus custom provincial rates
- Net cost of a gift and the effective credit percentage
- Compares one return claiming everything against splitting a gift with a spouse

## How it works

Federal credit = `14% x min(gift, 200) + 29% x (gift above 200, less the top part) + 33% x top part`, where the top part is `min(gift above 200, income - 258,482)`. Provincial credit uses the same first-200 split at the provincial rates. Net cost is `gift - total credit`.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/donation-tax-credit-calculator.git
cd donation-tax-credit-calculator
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions. Government rates and limits change. They are editable in the tool, so verify them for the current year.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
