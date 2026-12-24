# Pre-Screening Assignment: Founding Engineer

Build a small full-stack app called **Mini Morning Brief**. A user adds stocks to a watchlist, and the app turns sample market data into a short, fact-only brief for each stock.

* **Expected effort:** 4–8 hours. Keep it focused. We value a small, working, well-built app over a large unfinished one.  
* **Deadline:** submit within 5 days of receiving this assignment, together with your job application.  
* **Sample data:** [mini\_morning\_brief\_sample\_data](https://docs.google.com/spreadsheets/d/17tg5B1KewKy6khCKqIcUc-s8dcbr5ugDN1pW_F8msoY/edit?usp=sharing)https\://docs.google.com/spreadsheets/d/17tg5B1KewKy6khCKqIcUc-s8dcbr5ugDN1pW\_F8msoY/edit?usp=sharing  (one CSV file, fictional stocks).

## The scenario

Traders want a quick view of what changed in the stocks they follow before the market opens. Your app reads end-of-day price data, calculates a few simple facts for each stock, and raises flags when written rules are met.

The brief must stay **factual**. It reports numbers and flags. It must never say buy, sell or hold, give targets, or predict prices.

## What to build

The app has four parts. A single user is enough; you do not need sign-up or login.

1. **Data import job**  
   * A script that loads the sample CSV into PostgreSQL.  
   * Running it twice must not create duplicate rows.  
   * The file has a few bad rows on purpose. Decide how to handle them, log what you skipped, and explain your choice in the README.  
   * Python is preferred for this job; Node.js is acceptable.  
2. **Brief engine**  
   * For a given date (default: the latest date in the data), calculate the facts and flags in the next section for every stock on the watchlist.  
   * All numbers and flags come from code, using the rules given. No guesswork and no hard-coded results.  
3. **Backend API** (Node.js with TypeScript; NestJS preferred, Express acceptable)  
   * GET /instruments: list available stocks.  
   * GET /watchlist, POST /watchlist, DELETE /watchlist/:symbol: manage the watchlist.  
   * GET /brief?date=YYYY-MM-DD: the brief for that date.  
   * Validate inputs and return clear error responses (for example an unknown symbol or a date with no data).  
4. **Web app** (Next.js or React with TypeScript)  
   * A page to add and remove stocks from the watchlist.  
   * A brief page with one card per stock: the facts, its flags in colour by level, and one plain sentence built from the facts.  
   * Show the data date on the page (“Data as of 17 Dec 2026”).  
   * It should work on a phone screen.

## Sample datadataa

The CSV holds about three months of daily data (21 Sep – 17 Dec 2026\) for 8 fictional stocks. One row is one stock on one trading day. Prices are in ₹.

| Column | Type | Example |
| :---- | :---- | :---- |
| date | YYYY-MM-DD | 2026-12-17 |
| symbol | text | ALPHAENG |
| name | text | Alpha Engineering Ltd |
| sector | text | Capital Goods |
| open, high, low, close | decimal | 1412.71 |
| volume | integer | 466000 |

Rows are not in date order. Not every stock trades on every day, and a few rows are invalid or repeated, as real data often is.

## Brief rules

Calculate these facts for each stock on the brief date. “Previous 20 days” means the 20 trading days for that stock before the brief date, not counting the brief date itself.

| Fact | Calculation |
| :---- | :---- |
| Close | Closing price on the brief date |
| Day change % | (close − previous trading day’s close) ÷ previous close × 100 |
| Volume ratio | volume on the brief date ÷ average volume of the previous 20 days |
| 20-day high / low | highest and lowest close in the previous 20 days |

Then apply these flag rules. A stock can have more than one flag.

| Flag | Level | Rule |
| :---- | :---- | :---- |
| Large move | Critical | day change is 5% or more, up or down |
| Notable move | Caution | day change is 2% or more but below 5%, up or down |
| Volume spike | Caution | volume ratio is 2.0 or more |
| New 20-day high | Info | close is above the 20-day high |
| New 20-day low | Info | close is below the 20-day low |

If a stock has fewer than 21 trading days of data up to the brief date, show “Not enough history” and no flags.

Order the cards by highest flag level (Critical, then Caution, then Info, then none), then by the size of the day change, largest first.

The sentence on each card must use only the calculated facts, for example: *“ALPHAENG closed at ₹1,412.71, up 3.20%, on 2.6 times its 20-day average volume.”* Build it from a template in code. Do not use an AI model for this part.

## Technical requirements

* TypeScript for the API and web app; PostgreSQL for storage.  
* One command starts everything locally, preferably docker compose up (database, API, web app). If you can’t use Docker, give exact setup steps.  
* Host the app on **Vercel** (free plan) and share the live link. The web app must run on Vercel. The API and PostgreSQL can run on Vercel or any free service (for example Render, Railway, Neon or Supabase). Load the sample data so the live brief works, and keep it running until we finish reviewing.  
* Database schema created through migrations, not by hand.  
* Unit tests for the brief engine at minimum: the calculations, each flag rule, the “Not enough history” case and the ordering.  
* No secrets in the repository. Use a .env.example file.  
* Sensible project structure, clear names and small functions. Comments only where the reason isn’t obvious.  
* You may use any libraries, frameworks and AI coding tools you like. You must understand and be able to explain every line you submit; we will ask you about it in the interview.

## Optional extras

Only if you have time after the core is done and tested. Pick one or two at most.

* A date picker on the brief page to view earlier dates.  
* A small sector summary at the top of the brief (number of stocks up and down per sector).  
* An endpoint that rebuilds the brief right after the watchlist changes, with simple caching.  
* A GitHub Actions workflow that runs the tests.  
* Automatic deploys from GitHub to your hosted app when you push to the main branch.

## What to submit

Email **Projectsaarthi0to1@gmail.com** with the subject *Founding Engineer – \[Your name\]*, including:

* ☐ Your CV.  
* ☐ A link to a private GitHub repository with your code. we will ask for sharing if your live demo works as expected  
* ☐ The live link to your app on Vercel.  
* ☐ A README covering setup steps, how you handled the bad rows, key design decisions, what you would improve with more time, and roughly how long you spent.  
* ☐ A short screen recording (up to 5 minutes) showing the app working. Optional, but helpful.  
* ☐ Your current and expected CTC and your notice period.

Applications without a completed assignment will not be considered.

## How we evaluate

| Area | What we look for |
| :---- | :---- |
| Correctness | The brief matches the rules exactly, including edge cases and bad data |
| Code quality | Readable, well-structured, consistent code across Python and TypeScript |
| Data handling | Clean schema, safe and repeatable imports, sensible validation |
| API design | Clear endpoints, input validation, useful error responses |
| Frontend | Simple, clear, works on mobile; facts and flags easy to scan |
| Testing | Meaningful tests for the brief engine |
| Communication | A README a new teammate could follow, with honest trade-offs |

Shortlisted candidates will be invited to a 45–60 minute call. In it, we will ask you to:

* Give a full working demo of the live app, from importing data to viewing the brief.  
* Show where things live in the code: which files and modules handle the import, the brief engine, the API and the web app.  
* Explain the purpose and logic of your main parts: why you built them this way, how the rules are applied, and the trade-offs you made.  
* Make a small change to the code live, so we can see you work with it.

The code must be your own work. AI tools and libraries are fine, but you must be able to explain and change any part of it. If you can’t explain your own submission, we will not proceed with your application.