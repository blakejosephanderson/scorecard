# Revenue Readiness Scorecard

A 12-question scorecard from Blake Anderson Consulting. Visitors rate their business 0 to 5 across six stages (Goal, Product-market fit, Marketing, Sales, Fulfillment, Follow-up), see their results on screen, and get a copy by email.

- `index.html`: the whole site. Scoring happens in the browser.
- `Code.gs`: the Google Apps Script behind the sign-up form. It saves date, first name, last name and email to the sign-ups Google Sheet and emails the results. Answers and scores are not stored.

To change the script, edit it in Apps Script (Extensions > Apps Script from the sign-ups Sheet), then Deploy > Manage deployments > edit > New version, so the web app address stays the same.
