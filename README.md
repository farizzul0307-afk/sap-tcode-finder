# sap-tcode-finder

Find standard SAP transaction codes by code or by plain words. Type `MIGO`, `me2` or "not authorised" and the matching transactions appear, best match first. Filter by module (MM, WM, SD, FI, Support) and copy a code with one click. A quiz mode asks which transaction does a task, with four choices from the same module.

**Live page:** https://farizzul0307-afk.github.io/sap-tcode-finder/

## What is in it

- 67 standard transaction codes for materials management, classic warehouse management, sales and distribution, finance and everyday support (authorisation checks, background jobs, short dumps, lock entries)
- Notes where S/4HANA replaced a transaction, for example MB1A by MIGO and vendor or customer master transactions by BP
- Standard SAP codes only. No company-specific Z transactions

## Use it

Open `index.html` in a browser. No install, no build step, no network.

## Tests

The list and the search are in `tcodes.js`, which runs without a browser:

```
node test.js
```

8 tests check that codes are unique and have a module and description, that an exact code ranks first, that a prefix finds a family (ME2...), that plain-word searches find the right transaction, that every search word must match, the module filter, and that quiz questions have four different choices that include the answer.

## Limits

Each system has its own configuration and custom transactions, and some codes behave differently between SAP ECC and S/4HANA. Classic WM (LE-WM) is succeeded by Extended Warehouse Management in S/4HANA.

MIT License.
