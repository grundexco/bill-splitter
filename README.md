# Bill Splitter

A simple Next.js app that splits a bill and tip evenly between people. It runs entirely on your computer, with no login and no accounts.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## How it works

- Enter the bill amount, choose a tip (or type a custom percent), and set the number of people.
- All math is done in whole cents, so the shares always add up to the exact total. When the total can't be divided evenly, a few people pay one cent more and the app says so.
