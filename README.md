# Bank Management System

A secure full-stack banking application: account creation, deposits, withdrawals, fund transfers, and transaction history, with JWT authentication and role-based authorization.

**Stack:** Java 17 · Spring Boot 3 · Spring Security · Spring Data JPA · MySQL · React 18 · Vite · Tailwind CSS

---

## Project structure

```
bank-management-system/
├── backend/                                   # Spring Boot API
│   ├── pom.xml
│   └── src/main/java/com/bank/management/
│       ├── BankManagementApplication.java
│       ├── config/
│       │   └── SecurityConfig.java            # Spring Security + CORS + role rules
│       ├── controller/
│       │   ├── AuthController.java            # /auth/register, /auth/login
│       │   ├── AccountController.java         # /accounts (create, list, get)
│       │   └── TransactionController.java     # /transactions/{deposit,withdraw,transfer,history}
│       ├── dto/
│       │   ├── request/                       # Validated request payloads
│       │   └── response/                      # JwtResponse, AccountResponse, TransactionResponse, ApiResponse
│       ├── entity/
│       │   ├── User.java
│       │   ├── Account.java
│       │   ├── Transaction.java
│       │   └── Role.java
│       ├── repository/                        # Spring Data JPA repositories
│       ├── security/
│       │   ├── JwtUtils.java                  # token generation/validation
│       │   ├── JwtAuthFilter.java              # request-level auth filter
│       │   ├── UserDetailsImpl.java
│       │   └── UserDetailsServiceImpl.java
│       ├── service/
│       │   ├── AuthService.java
│       │   ├── AccountService.java
│       │   ├── TransactionService.java        # deposit/withdraw/transfer, row-locking, consistency
│       │   └── EmailService.java               # async transaction notifications
│       ├── exception/                          # custom exceptions + @RestControllerAdvice
│       └── util/
│           └── IdGenerator.java
│   └── src/main/resources/application.yml
│
├── frontend/                                   # React SPA
│   ├── package.json / vite.config.js / tailwind.config.js
│   ├── index.html
│   └── src/
│       ├── api/                                # axios instance + typed API calls
│       ├── context/AuthContext.jsx             # global auth state
│       ├── routes/PrivateRoute.jsx
│       ├── components/
│       │   ├── common/                         # Button, Input, Card, Alert, AmountDisplay
│       │   ├── dashboard/DashboardLayout.jsx
│       │   └── account/DepositWithdrawModal.jsx
│       ├── pages/
│       │   ├── LoginPage.jsx / RegisterPage.jsx
│       │   ├── DashboardPage.jsx               # balance overview
│       │   ├── AccountsPage.jsx                # open accounts, deposit/withdraw
│       │   ├── TransferPage.jsx
│       │   └── HistoryPage.jsx
│       ├── App.jsx
│       └── main.jsx
│
└── docker-compose.yml                          # local MySQL
```

---

## Key design decisions

- **Fund-transfer consistency:** `TransactionService.transfer()` locks both accounts with `SELECT ... FOR UPDATE` (via `@Lock(PESSIMISTIC_WRITE)`), always in ascending account-number order, so concurrent transfers can never deadlock or double-spend a balance. Each account also carries an `@Version` column as a secondary optimistic-lock safety net.
- **Security:** passwords are BCrypt-hashed (strength 12); all endpoints except `/auth/**` require a valid JWT; `/admin/**` requires `ROLE_ADMIN`; ownership checks in `AccountService.assertOwnership()` stop customers from reading or acting on someone else's account even with a valid token.
- **Notifications:** `EmailService` methods are `@Async`, so a slow SMTP call never delays the transaction response, and email failures never roll back an already-committed transaction.
- **Ledger integrity:** every transaction (deposit, withdrawal, and both legs of a transfer) is written as an immutable `Transaction` row with a unique reference ID, `balanceAfter` snapshot, and status — giving a full audit trail for the history screen.

## Running locally

**Backend**
```bash
cd backend
docker compose -f ../docker-compose.yml up -d      # starts MySQL on :3306
export DB_USERNAME=root DB_PASSWORD=root
export MAIL_USERNAME=you@gmail.com MAIL_PASSWORD=your-app-password
./mvnw spring-boot:run                              # API on :8080/api
```

**Frontend**
```bash
cd frontend
npm install
npm run dev                                         # UI on :3000, proxies /api to :8080
```

Open `http://localhost:3000`, register an account, and start banking.

## API summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a user, returns JWT |
| POST | `/api/auth/login` | Public | Authenticate, returns JWT |
| POST | `/api/accounts` | User | Open a SAVINGS or CURRENT account |
| GET | `/api/accounts` | User | List the caller's accounts |
| GET | `/api/accounts/{accountNumber}` | Owner/Admin | Account detail |
| POST | `/api/transactions/deposit` | Owner | Deposit funds |
| POST | `/api/transactions/withdraw` | Owner | Withdraw funds |
| POST | `/api/transactions/transfer` | Owner | Transfer between accounts |
| GET | `/api/transactions/history/{accountNumber}` | Owner/Admin | Paginated transaction history |
