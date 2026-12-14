# Executive Business Performance

Why can profit miss budget when revenue beats it?

## Run locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8000/. The interface uses HTML, CSS and JavaScript without a build step. Links back to the portfolio require permission.

## Method and findings

The calculation module in `dist/finance.js` aggregates four regions and holds January through September fixed when forecasting Q4. The dashboard in `dist/performance.js` compares budget, actuals and three adjustable assumptions. Percentage-point changes apply independently.

Revenue exceeded plan by $427,035 through September, but operating profit missed by $34,644. Freight exceeded budget by $80,934. Investigate freight and shipment mix in the West. A one-point gross margin gain raises modeled profit by $43,231, compared with $14,553 for one additional point of revenue performance.

Run `node --test tests/forecast.cjs` to check the base forecast and three sensitivities. These comparisons assume no offsetting changes in volume or price.

## Scope

Caleb Underdown developed these portfolio examples with assistance from ChatGPT Sites and Codex for implementation, synthetic data, documentation and validation. The demonstration records contain no employer, church or client data.

[Executive brief](reports/executive-brief.pdf)

![Executive report preview](screenshots/brief.png)
