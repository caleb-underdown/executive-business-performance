# Executive Business Performance

Why can profit miss budget when revenue beats it?

[Open Executive Business Performance](https://calebunderdown.com/performance.html) · Private preview, access required

![Executive Business Performance overview](screenshots/overview.jpg)

## Run locally

From the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory dist` and open http://127.0.0.1:8000/. The interface uses HTML, CSS and JavaScript without a build step. Links back to the portfolio require permission.

## Method and findings

The calculation module in `dist/finance.js` aggregates four regions and holds January through September fixed when forecasting Q4. The dashboard in `dist/performance.js` compares budget, actuals and three adjustable assumptions. Percentage-point changes apply independently.

Revenue exceeded plan by $427,035 through September, but operating profit missed by $34,644. Freight exceeded budget by $80,934. Investigate freight and shipment mix in the West. A one-point gross margin gain raises modeled profit by $43,231, compared with $14,553 for one additional point of revenue performance.

Run `node --test` to check the base forecast and three sensitivities. These comparisons assume no offsetting changes in volume or price.

## Data guide

| Field | Meaning |
| --- | --- |
| Region and month | Reporting unit and fiscal period |
| Revenue variance | Actual sales less planned sales in USD |
| Operating margin | Operating profit divided by revenue |
| Q4 forecast | Scenario for October through December combined with fixed year-to-date actuals for the annual outlook |

## Limitations

The model holds past results fixed. Check product mix, shipment volumes and contracts before attributing the freight variance to rates.

## Scope

Caleb Underdown developed these portfolio examples with assistance from ChatGPT Sites and Codex for implementation, synthetic data, documentation and validation. The demonstration records contain no employer, church or client data.

[Executive brief](reports/executive-brief.pdf)

![Executive report preview](screenshots/brief.png)
