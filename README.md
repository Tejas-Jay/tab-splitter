# Trip Splitter

A small two-page React + Redux Toolkit + strict TypeScript expense splitter for the Recruiterflow frontend intern assignment.

## Run

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Implementation decisions

1. **Money is stored in paise.** The assignment's data model already requires integer paise, so parsing, splitting and balances stay integer-based and avoid floating-point money errors. Display formatting converts paise to Indian currency only at the UI boundary.
2. **Redux owns members and expenses; form state stays local.** Members and expenses are shared application data and therefore live in Redux Toolkit. The add-expense draft is temporary UI state, so it remains inside the form component until Save. A small effect persists the Redux data to `localStorage`.
3. **One deterministic rounding rule.** For equal and percentage splits, each member first receives the floor of their calculated paise share. Any leftover paise is assigned, one at a time, to members in the split's declared order. This rule is used consistently and guarantees that every split totals exactly the original expense.

## What I would improve with another day

I would add edit-expense support, richer keyboard/focus feedback, more property-based tests around rounding and malformed persisted data, and a small confirmation toast instead of the browser confirmation dialog for deletion.

## AI usage

AI assistance was used to help scaffold and review parts of the implementation, while keeping the assignment's constraints in mind. The final code was structured so that the money, split, balance and validation logic can be explained and tested independently of React.
