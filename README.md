# Valases BMS 360 | Restaurant preview

This directory runs independently of the Valases assessment platform. Use sample data only. No package install or credentials are required. Tested with Node.js 24.

## Run locally

From this folder, run `node server.js` and open [the restaurant](http://127.0.0.1:3611/). Windows users can run `Start-BMS360.cmd`. The server binds to loopback and reads and writes local.json. Each tab can use a different demo role.

Run `node build.js` after editing the source, then reload the browser. Restart the server after editing server-side logic. Run `node test.js` before merging. Both startup and tests rebuild the preview.

The generated BMS360.html can be opened directly in Chrome for a separate offline demo. It uses browser storage, so changes do not transfer between offline and server previews.

## Source ownership

| File | Area |
| --- | --- |
| src/workspace.js | Shell, navigation, roles, shared controls, forms, polling and API adapter |
| src/overview.js | Performance, dining room occupancy, best sellers and alerts |
| src/service.js | Tables, order stages, kitchen and billing |
| src/menu.js | Recipes, cost estimates, customer menu and basket |
| src/stock.js | Batches, waste, purchases and supplier totals |
| src/finance.js | Sales, journal, expenses and operating statement |
| src/team.js | Demo accounts and page permissions |
| src/base.css and src/theme.css | Base layout, brand palette, type and shared components |
| src/pages.css and src/responsive.css | Page layouts, breakpoints and print styles |
| server.js | Local demo data, actions and role-specific responses |
| build.js | Source assembly and standalone preview generation |

Edit the source files. The generated app.js, style.css and BMS360.html are ignored by Git to keep feature branches independent. The script files share a browser scope. Keep new function names unique and register new files in build.js. The BMS 360 mark is a vector implementation of the approved concept in bms360-mark.svg. The endorsement uses the official Valases website wordmark. Both assets are embedded by build.js. Lucide attribution is in LUCIDE-LICENSE.

## Integration boundaries

The browser uses POST /demo to switch roles, /state to load the current role's data and /action to submit changes. The server validates actions and quantities on a copy before committing it. The standalone build and tests extract the shared logic between the day and file declarations in server.js. Keep those boundaries intact or update the build and tests together.

The preview represents one restaurant. Demo role switching is open to anyone using the preview. Production work includes authenticated accounts, company and outlet isolation, durable transactional storage, audit history, payment processing and tax handling. Accounting reports use INR, recorded payments and costs, and the India business date. The preview does not contact external services.

## Quick acceptance check

Open Live menu and order the last broccoli soup. Check that availability falls to zero. Advance the ticket in Kitchen, mark it served as Waiter, and record payment as Sales. As Owner, inspect the journal and receive a new batch under Inventory. Verify that the menu updates across tabs. Use a fresh demo dataset for repeatable starting quantities.
