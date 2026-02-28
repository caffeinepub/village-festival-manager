# Village Festival Manager

## Current State
The project has a frontend scaffold (shadcn UI components, hooks, main.tsx) but is missing the App.tsx and all page components. The backend main.mo file is completely absent, causing a compile error.

## Requested Changes (Diff)

### Add
- Backend: main.mo with full Motoko implementation for festival management
- Frontend: App.tsx with navigation and routing
- Page 1 - Festivals: Create/manage festivals with name, per-family amount, start/end dates, organizers, incharge person
- Page 2 - Collections: Track family payments with family name, mobile number, paid amount, balance amount, payment type (cash/online/cheque), collector name
- Page 3 - Expenses: Record expenses by category (food, flower, festival items, petrol, dress, decoration, retail shop, others) with description and amount
- Page 4 - Analytics: Dashboard showing total collected, total expenses, balance, collection progress bar, expense breakdown by category, WhatsApp share summary button
- Page 5 - Review: Feature checklist of implemented items, star-rating feedback form, display submitted feedback

### Modify
- Nothing (rebuilding from scratch)

### Remove
- Nothing

## Implementation Plan
1. Create main.mo with actors for: festivals CRUD, collections CRUD, expenses CRUD, feedback CRUD
2. Data types: Festival, Collection, Expense, Feedback records with stable storage
3. Query/update functions for all CRUD operations plus analytics aggregation
4. Frontend App.tsx with tab-based navigation (5 tabs)
5. FestivalsPage: form to create festival, list of festivals
6. CollectionsPage: select festival, add family payment record, view all collections with paid/balance calculation
7. ExpensesPage: select festival, add expense by category, list all expenses
8. AnalyticsPage: aggregate stats per festival, progress bar, category chart, WhatsApp share
9. ReviewPage: static feature checklist, feedback submission form, feedback list display
