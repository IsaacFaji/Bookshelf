# BookShelf — Technical and Infrastructure Documentation

**Course:** IT 340 — Full Stack Project  
**Project:** BookShelf  
**Semester:** Fall 2026

---

## 1. Project Overview

BookShelf is a full-stack web application designed to help users discover books, search for titles, explore featured books, and maintain personal reading lists.

The application integrates with the Open Library API to retrieve book information. Users can register accounts, verify their email addresses, securely log in, and save books to persistent reading lists.

BookShelf is hosted across four virtual machines using VMware Workstation Pro. Each virtual machine has a dedicated role to separate application responsibilities, improve security, and simplify system administration.

### Core Features

- User registration and authentication
- Email verification during registration
- Email-based two-step login authentication
- Book search using the Open Library API
- Book sorting and filtering
- Randomly rotating featured books
- Book covers, authors, publication years, and ratings
- Persistent personal reading lists
- Centralized system and application logging
- Secure communication restrictions between virtual machines

---

## 2. Technology Stack

### Frontend Technologies

| Technology | Purpose |
|---|---|
| React | Builds interactive user interfaces using reusable components |
| Vite | Serves the frontend and processes React JSX |
| JavaScript | Implements application logic and interactivity |
| HTML | Defines webpage structure |
| CSS | Controls visual appearance and responsive layouts |
| Fetch API | Sends asynchronous HTTP requests |
| Open Library API | Provides external book information |

### Backend Technologies

| Technology | Purpose |
|---|---|
| Node.js | Executes JavaScript outside the browser |
| Express.js | Provides HTTP endpoints and backend routing |
| Mongoose | Connects the backend to MongoDB |
| bcrypt | Securely hashes user passwords |
| JSON Web Tokens | Manages authenticated user sessions |
| dotenv | Loads sensitive configuration from environment variables |
| Helmet | Adds HTTP security headers |
| Express Rate Limit | Restricts excessive authentication requests |
| Node.js Crypto | Generates secure tokens, login codes, and keyed hashes |
| Nodemailer | Delivers verification emails through SMTP |

### Database Technologies

| Technology | Purpose |
|---|---|
| MongoDB Community Edition | Stores persistent application data |
| MongoDB Shell | Supports database administration and inspection |
| Mongoose Schemas | Defines application data structures and validation |

### Infrastructure Technologies

| Technology | Purpose |
|---|---|
| VMware Workstation Pro | Hosts the virtual machines |
| Ubuntu Desktop | Frontend operating system |
| Ubuntu Server | Backend, database, and logging operating systems |
| Netplan | Configures static network addresses |
| UFW | Restricts network traffic |
| OpenSSH | Provides remote system administration |
| systemd | Manages background services |
| rsyslog | Collects and forwards logs |
| logrotate | Manages log file retention and rotation |
| Git | Tracks source code changes |
| GitHub | Hosts the project repository |
| Trello | Tracks project development tasks |

---

## 3. System Architecture

BookShelf follows a distributed architecture consisting of four virtual machines.

Each virtual machine performs a separate function:

1. Frontend server
2. Backend application server
3. Database server
4. Centralized logging server

The frontend communicates with the backend through HTTP API requests. The backend processes application logic and communicates with MongoDB. The backend and database servers forward logs to the centralized logging server.

### Architecture Diagram

```text
        Open Library API        SMTP Provider
                |                    |
                +---------+----------+
                          |
                    Internet/NAT
                          |
Windows Host ------ Frontend VM
                    192.168.91.10
                          |
                    Backend API
                          |
                     Backend VM
                    192.168.91.20
                       /      \
                      /        \
               Database VM    Logging VM
              192.168.91.30  192.168.91.40
                      |            ^
                      +------------+
                       Log forwarding
```

All four virtual machines share a private VMware network.

The frontend also hosts an email relay that accepts authenticated requests from the backend and communicates with an external SMTP provider.

---

## 4. Virtual Machine Configuration

### 4.1 Frontend Virtual Machine

| Property | Configuration |
|---|---|
| Operating system | Ubuntu Desktop |
| IP address | 192.168.91.10 |
| RAM | 6 GB |
| Private network | VMnet1 |
| Internet network | VMnet8 NAT |
| Web server | Vite |
| Web server port | TCP 5173 |
| Email relay port | TCP 3001 |

The frontend VM hosts the React application and email relay.

Responsibilities include:

- Serving the BookShelf website
- Displaying application pages
- Handling user interaction
- Retrieving book information
- Forwarding API requests to the backend
- Sending verification emails through SMTP
- Maintaining the Git working repository
- Pushing source code changes to GitHub

The frontend VM is the only virtual machine intended to maintain direct internet access during normal operation.

### 4.2 Backend Virtual Machine

| Property | Configuration |
|---|---|
| Hostname | bookshelf-backend |
| Operating system | Ubuntu Server 24.04 |
| IP address | 192.168.91.20 |
| RAM | 2 GB |
| Virtual CPUs | 1 |
| Storage | 20 GB |
| Network | VMnet1 |
| API port | TCP 3000 |
| SSH port | TCP 22222 |

The backend VM hosts the Node.js and Express application.

Responsibilities include:

- Processing API requests
- Validating user input
- Registering user accounts
- Hashing passwords
- Authenticating users
- Generating email verification tokens
- Generating login verification codes
- Issuing authenticated session cookies
- Managing reading lists
- Communicating with MongoDB
- Generating and forwarding application logs

The backend is not directly accessible from the Windows host through its application port.

### 4.3 Database Virtual Machine

| Property | Configuration |
|---|---|
| Hostname | bookshelf-database |
| Operating system | Ubuntu Server 24.04 |
| IP address | 192.168.91.30 |
| RAM | 2 GB |
| Virtual CPUs | 1 |
| Storage | 20 GB |
| Network | VMnet1 |
| Database | MongoDB Community Edition 8.0 |
| Database port | TCP 27017 |
| SSH port | TCP 22222 |

The database VM provides persistent storage for the application.

Stored information includes:

- User accounts
- Email addresses
- Password hashes
- Email verification status
- Temporary email verification tokens
- Temporary login verification challenges
- Personal reading lists

The database accepts application connections from the backend VM.

Direct database access from the frontend VM is restricted.

### 4.4 Logging Virtual Machine

| Property | Configuration |
|---|---|
| Hostname | bookshelf-logging |
| Operating system | Ubuntu Server |
| IP address | 192.168.91.40 |
| Network | VMnet1 |
| Logging software | rsyslog |
| Log management | logrotate |
| Logging port | TCP 514 |
| SSH port | TCP 22222 |

The logging VM collects centralized system and application logs.

Responsibilities include:

- Receiving remote syslog messages
- Organizing logs by source server
- Storing custom application logs
- Supporting troubleshooting and security monitoring
- Managing log retention and rotation

The logging VM does not host application pages or store application database records.

---

## 5. Network Configuration

### 5.1 Private Virtual Network

The virtual machines communicate through VMware's VMnet1 host-only network.

| Property | Configuration |
|---|---|
| Network address | 192.168.91.0 |
| Subnet mask | 255.255.255.0 |
| CIDR notation | /24 |
| Windows host adapter | 192.168.91.1 |

Static IP addresses ensure that virtual machines can communicate consistently without relying on dynamically assigned addresses.

### 5.2 IP Address Assignments

| Device | IP address |
|---|---|
| Windows host | 192.168.91.1 |
| Frontend VM | 192.168.91.10 |
| Backend VM | 192.168.91.20 |
| Database VM | 192.168.91.30 |
| Logging VM | 192.168.91.40 |

### 5.3 Application Communication

| Source | Destination | Port | Purpose |
|---|---|---|---|
| Windows host | Frontend | 5173 | Website access |
| Frontend | Backend | 3000 | Application API requests |
| Frontend | Backend | 22222 | SSH administration |
| Backend | Frontend | 3001 | Email relay requests |
| Backend | Database | 27017 | MongoDB operations |
| Backend | Database | 22222 | SSH administration |
| Backend | Logging | 514 | Log forwarding |
| Backend | Logging | 22222 | SSH administration |
| Database | Logging | 514 | Log forwarding |
| Frontend | SMTP provider | Provider-specific | Email delivery |
| Web client | Open Library | 443 | Book information |

### 5.4 Internet Access

The frontend VM uses an additional VMware NAT network adapter to access external services.

The backend, database, and logging VMs are intended to operate without direct internet access during normal deployment.

Temporary internet access was used when necessary to install required software and dependencies.

### 5.5 Remote Administration

SSH is used to administer the server virtual machines.

The default SSH port was changed from TCP 22 to TCP 22222.

Administrative access follows this structure:

```text
Frontend
    |
    | SSH
    v
Backend
    |
    +---- SSH ---- Database
    |
    +---- SSH ---- Logging
```

This structure prevents the frontend from requiring direct SSH access to the database and logging servers.

Changing the SSH port reduces exposure to routine automated scans but does not replace firewall restrictions or secure authentication.

---

## 6. Frontend Application

The frontend was developed using React and Vite.

React allows the application to be divided into reusable components, while Vite processes JSX, manages frontend dependencies, and serves the application.

### 6.1 Visual Design

BookShelf uses a consistent visual design throughout the website.

The design includes:

- Warm cream backgrounds
- Navy navigation bars and buttons
- Classic serif headings
- Simple outlined book cards
- Responsive book grids
- Centered authentication forms
- Consistent navigation and footer elements

### 6.2 Application Pages

| Page | Purpose |
|---|---|
| Home | Displays featured books and introduces the application |
| Login | Authenticates users and handles login verification |
| Register | Creates new user accounts |
| Search Results | Displays matching books and search filters |
| Reading List | Displays books saved by the authenticated user |
| Verify Email | Confirms ownership of a registered email address |
| Resend Verification | Requests a replacement registration verification email |

The login verification stage is integrated into the existing login page rather than requiring a separate page.

### 6.3 Important Frontend Files

| File | Purpose |
|---|---|
| src/main.jsx | Initializes React and the authentication provider |
| src/App.jsx | Controls application pages and navigation |
| src/App.css | Defines application styling |
| src/index.css | Defines global styling |
| src/Login.jsx | Handles credentials and login verification codes |
| src/Register.jsx | Handles account registration |
| src/AuthContext.jsx | Manages global authentication state |
| src/api.js | Communicates with backend API endpoints |
| src/booksApi.js | Communicates with Open Library |
| src/BookCard.jsx | Displays individual books |
| src/FeaturedBooks.jsx | Displays featured book selections |
| src/SearchResults.jsx | Displays search results and filtering |
| src/ResendVerification.jsx | Requests new registration verification emails |
| vite.config.js | Configures Vite and backend API proxying |

### 6.4 API Proxy

Vite forwards requests beginning with `/api` to the backend server.

```text
Browser request:
http://192.168.91.10:5173/api/auth/login

Backend destination:
http://192.168.91.20:3000/api/auth/login
```

This allows the browser to communicate with the backend through the frontend server.

It also simplifies cookie-based authentication and avoids exposing the backend directly to the Windows host.

---

## 7. External API Integration

BookShelf uses the Open Library API to retrieve book information.

Open Library provides publicly accessible book metadata without requiring a paid subscription.

### 7.1 Book Search

Users can search for books through the website.

Search results may include:

- Book title
- Author
- Publication year
- Cover image
- Average rating
- Rating count

### 7.2 Sorting and Filtering

The search interface supports sorting and filtering based on available Open Library metadata.

Supported options include:

- Relevance
- Rating-related sorting
- Genre or subject
- Language
- Publication year ranges

The accuracy and completeness of search results depend on the information supplied by Open Library.

### 7.3 Featured Books

The homepage displays eight featured books selected from a larger candidate pool.

The selection rotates randomly to provide variety between visits.

Rating-related information helps determine the candidate selection.

### 7.4 External API Limitations

BookShelf depends on Open Library for external book information.

Potential limitations include:

- Missing cover images
- Missing publication information
- Incomplete rating information
- API availability
- External request limits
- Inconsistent metadata

The application handles unavailable information and failed requests without intentionally exposing internal server errors.

---

## 8. Backend Application

The backend is implemented using Node.js and Express.

Express provides HTTP endpoints that process frontend requests and communicate with the database.

The backend is responsible for sensitive application operations. Password validation, authentication decisions, and database access are performed on the server rather than relying exclusively on frontend validation.

### 8.1 Important Backend Files

| File | Purpose |
|---|---|
| server.js | Configures and starts the Express application |
| models/User.js | Defines user account records |
| models/ReadingList.js | Defines saved book records |
| models/LoginChallenge.js | Defines temporary login challenges |
| routes/auth.js | Handles authentication endpoints |
| routes/readingList.js | Handles reading list operations |
| middleware/auth.js | Validates authenticated sessions |
| services/email.js | Communicates with the email relay |
| utils/verification.js | Generates registration verification tokens |
| utils/loginVerification.js | Generates and hashes login codes |
| utils/logger.js | Generates structured application logs |
| package.json | Defines dependencies and application metadata |
| package-lock.json | Records installed dependency versions |
| .env | Stores private environment configuration |

### 8.2 API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Checks backend and database availability |
| POST | /api/auth/register | Creates a user account |
| POST | /api/auth/verify-email | Verifies an email address |
| POST | /api/auth/resend-verification | Requests a new verification email |
| POST | /api/auth/login | Validates credentials and sends a login code |
| POST | /api/auth/verify-login | Verifies a login code and establishes a session |
| GET | /api/auth/me | Retrieves the authenticated user |
| POST | /api/auth/logout | Clears the session cookie |
| GET | /api/reading-list | Retrieves saved books |
| POST | /api/reading-list | Adds a book |
| DELETE | /api/reading-list/:id | Removes a saved book |

### 8.3 HTTP Response Codes

The backend uses standard HTTP response codes.

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource successfully created |
| 400 | Invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Resource conflict |
| 413 | Request exceeds permitted size |
| 429 | Too many requests |
| 500 | Internal server error |
| 502 | Upstream service or email delivery failure |

---

## 9. Database Design

BookShelf uses MongoDB as its persistent database.

MongoDB stores information as documents organized into collections.

Mongoose provides schemas, validation, indexes, and database operations.

### 9.1 Users Collection

| Field | Purpose |
|---|---|
| _id | Unique user identifier |
| email | Registered email address |
| passwordHash | bcrypt password hash |
| isVerified | Email verification status |
| verificationTokenHash | Hashed registration verification token |
| verificationTokenExpires | Registration token expiration |
| createdAt | Account creation timestamp |
| updatedAt | Account modification timestamp |

Email addresses are normalized and must be unique.

Passwords are never intentionally stored as plaintext.

### 9.2 Reading Lists Collection

| Field | Purpose |
|---|---|
| _id | Unique reading list record identifier |
| userId | Identifies the owner |
| bookId | Open Library book identifier |
| title | Book title |
| author | Book author |
| year | Publication year |
| coverId | Open Library cover identifier |
| rating | Average book rating |
| ratingCount | Number of ratings |
| createdAt | Record creation timestamp |
| updatedAt | Record modification timestamp |

A compound unique index prevents the same user from saving the same book multiple times.

Different users can independently save the same book.

### 9.3 Login Challenges Collection

| Field | Purpose |
|---|---|
| _id | Associated user identifier |
| challengeId | Random login challenge identifier |
| codeHash | Keyed hash of the verification code |
| expiresAt | Challenge expiration |
| attemptsRemaining | Number of remaining verification attempts |

Each user can have one active login challenge at a time.

Requesting a new login code replaces the previous challenge.

A MongoDB TTL index supports automatic cleanup of expired challenges. The backend also explicitly checks expiration during verification.

### 9.4 Database Authentication

MongoDB authentication is enabled.

Separate accounts are used for database administration and application access.

| Account | Role |
|---|---|
| bookshelfAdmin | Database administration |
| bookshelfApp | Read and write access to the BookShelf database |

The backend uses the application account instead of the administrative account.

This follows the principle of least privilege.

---

## 10. User Registration

Users register by providing an email address and password.

### Registration Process

1. The user submits the registration form.
2. The frontend sends the registration request to the backend.
3. The backend validates the email address and password.
4. The backend checks whether the email is already registered.
5. bcrypt generates a password hash.
6. A cryptographically random email verification token is generated.
7. The user account is stored in MongoDB.
8. The email relay sends a verification link.
9. The user verifies the email address.
10. The account becomes eligible for login.

### Password Requirements

Passwords must contain at least eight characters.

The backend also limits passwords to 72 UTF-8 bytes to remain compatible with bcrypt's input limitations.

Password validation is performed on both the frontend and backend.

### Password Hashing

bcrypt is used with a cost factor of 12.

bcrypt incorporates a salt and computational work to make password guessing more expensive.

The original password is not required for future authentication. Instead, bcrypt compares submitted passwords against the stored hash.

---

## 11. Email Verification

Email verification confirms that a user has access to the email address associated with the account.

During registration, the backend generates a random verification token using Node.js Crypto.

A hash of the token is stored in MongoDB rather than storing the original token.

The original token is included in a verification link sent to the user.

### Verification Process

1. The user opens the verification link.
2. The frontend extracts the verification token.
3. The token is submitted to the backend.
4. The backend hashes the submitted token.
5. The database is searched for a matching, unexpired token.
6. The account is marked as verified.
7. The verification token is removed.

Registration verification links expire after one hour.

Users can request a replacement verification email by providing their email address and password.

Unverified accounts cannot complete the login process.

---

## 12. Email-Based Two-Step Authentication

BookShelf implements an additional verification step during every new login.

The user must provide valid account credentials and demonstrate access to the registered email account.

### 12.1 First Authentication Stage

The user submits an email address and password.

The backend:

- Validates the request format.
- Retrieves the corresponding user account.
- Compares the password using bcrypt.
- Checks the account's email verification status.
- Generates a temporary login challenge.
- Generates a random six-digit verification code.
- Stores a keyed hash of the code in MongoDB.
- Sends the original code through the email relay.

No new authenticated session is issued during this stage.

### 12.2 Second Authentication Stage

The user enters the six-digit verification code received by email.

The backend:

- Validates the challenge identifier.
- Validates the verification code format.
- Checks challenge expiration.
- Checks the number of remaining attempts.
- Hashes the submitted code.
- Compares it against the stored hash.
- Consumes the challenge after successful verification.
- Issues a JWT session cookie.

The frontend updates the authenticated user state only after successful verification.

### 12.3 Login Challenge Security

| Security measure | Implementation |
|---|---|
| Code length | Six digits |
| Code generation | Node.js cryptographically secure random generator |
| Challenge identifier | 32 random bytes |
| Expiration | Five minutes |
| Maximum attempts | Five per challenge |
| Code storage | HMAC-SHA256 keyed hash |
| Code reuse | Prevented through atomic challenge consumption |
| Session issuance | Only after successful verification |

Users can restart the login process to request a replacement code.

### 12.4 Authentication Limitations

Email-based two-step authentication improves security compared with password-only authentication.

However, it depends on the security of the user's email account and is weaker than authenticator applications or hardware security keys.

It is not phishing-resistant and does not satisfy stricter authentication standards that exclude email as an out-of-band authentication factor.

---

## 13. Session Management

BookShelf uses JSON Web Tokens to manage authenticated sessions.

After successful login verification, the backend generates a signed JWT containing the user's identifier.

The token is returned through an HTTP cookie.

### Cookie Configuration

| Property | Configuration |
|---|---|
| Cookie name | bookshelf_token |
| HttpOnly | Enabled |
| SameSite | Strict |
| Secure | Disabled for local HTTP deployment |
| Cookie lifetime | One hour |
| Path | / |

The HttpOnly attribute prevents ordinary frontend JavaScript from directly reading the cookie.

SameSite Strict restricts the cookie from being included in cross-site requests.

The authentication middleware validates the token before allowing access to protected endpoints.

### Session Restoration

When the website loads, the frontend sends a request to `/api/auth/me`.

If the session cookie is valid, the frontend restores the authenticated user state.

This allows users to refresh the page without logging in again.

### Logout

Logging out clears the authentication cookie and removes the authenticated user state from the frontend.

JWTs are stateless. Clearing the cookie does not independently revoke a previously copied token before its expiration.

---

## 14. Personal Reading Lists

Authenticated users can save books to personal reading lists.

### Adding Books

When a user saves a book:

1. The frontend sends the book information to the backend.
2. The authentication middleware validates the session.
3. The backend validates the book information.
4. The backend associates the book with the authenticated user.
5. The record is stored in MongoDB.

### Removing Books

Users can remove previously saved books.

The backend checks both the reading list record identifier and the authenticated user's identifier.

This prevents users from deleting reading list records belonging to other accounts.

### Persistence

Reading lists are stored in MongoDB rather than browser memory.

Saved books remain available after logging out, refreshing the browser, or restarting the application.

---

## 15. Email Relay Infrastructure

The email relay is hosted on the frontend VM.

The backend does not require direct internet access to deliver emails.

Instead, it sends authenticated HTTP requests to the frontend relay.

### Email Delivery Architecture

```text
Backend VM
    |
    | Authenticated HTTP request
    | TCP 3001
    v
Frontend Email Relay
    |
    | SMTP over TLS
    v
External SMTP Provider
    |
    v
User Email Inbox
```

### Relay Endpoints

| Endpoint | Purpose |
|---|---|
| /health | Checks relay availability |
| /send-verification | Sends registration verification links |
| /send-login-code | Sends six-digit login codes |

### Relay Security

The relay requires a shared secret supplied through the `X-Relay-Secret` HTTP header.

The supplied secret is compared using Node.js's timing-safe comparison function.

The relay validates email addresses, verification tokens, and login code formats before attempting delivery.

SMTP credentials and relay secrets are stored in environment variables.

Sensitive credentials are excluded from the GitHub repository.

The relay uses Nodemailer with secure SMTP configuration to communicate with the external email provider.

---

## 16. Application Security

BookShelf implements multiple security controls at the frontend, backend, database, and network levels.

### 16.1 Input Validation

The backend validates incoming data before processing requests.

Validation includes:

- Email address format
- Password length
- Expected data types
- Verification token format
- Login code format
- MongoDB document identifiers
- Open Library book identifiers
- Book metadata length and numeric ranges

Frontend validation improves usability, but backend validation remains responsible for enforcing security requirements.

### 16.2 NoSQL Injection Prevention

BookShelf validates the expected types of authentication inputs.

For example, email addresses and passwords must be strings rather than JavaScript objects.

This prevents common attempts to supply MongoDB query operators in place of normal credentials.

Mongoose queries are constructed using explicitly selected and validated fields.

### 16.3 Password Protection

Passwords are protected using bcrypt hashing.

Plaintext passwords are not intentionally stored in the database or application logs.

### 16.4 Rate Limiting

Express Rate Limit restricts repeated authentication requests.

The authentication limiter is configured for 20 requests within a 15-minute window.

Rate limiting helps reduce:

- Password guessing
- Automated registration abuse
- Excessive verification requests
- Login code guessing

Login challenges also maintain an independent five-attempt limit.

The current rate limiter operates in application memory. Its counters reset when the backend restarts.

Because requests are proxied through Vite, multiple users may share the same backend-visible source IP address.

### 16.5 HTTP Security Headers

Helmet adds security-related HTTP response headers to the backend.

Express's `X-Powered-By` header is disabled to reduce unnecessary disclosure of implementation details.

### 16.6 Request Size Restrictions

The backend limits JSON request bodies to 10 KB.

The email relay limits JSON request bodies to 5 KB.

These restrictions reduce exposure to unnecessarily large request payloads.

### 16.7 Secret Management

Sensitive configuration is stored in `.env` files.

Examples include:

- Database passwords
- JWT signing secrets
- SMTP credentials
- Email relay authentication secrets

Environment files are excluded from Git through `.gitignore`.

Actual credentials must not be included in documentation, screenshots, source code commits, or application logs.

---

## 17. Firewall Configuration

UFW is used to restrict network communication between the virtual machines.

The intended firewall policy denies incoming connections by default and allows outgoing connections.

Only required incoming services are permitted.

### Frontend Firewall

| Source | Port | Purpose |
|---|---|---|
| Windows host | TCP 5173 | Website access |
| Backend VM | TCP 3001 | Email relay access |

### Backend Firewall

| Source | Port | Purpose |
|---|---|---|
| Frontend VM | TCP 3000 | Backend API access |
| Frontend VM | TCP 22222 | SSH administration |

### Database Firewall

| Source | Port | Purpose |
|---|---|---|
| Backend VM | TCP 27017 | MongoDB access |
| Backend VM | TCP 22222 | SSH administration |

### Logging Firewall

| Source | Port | Purpose |
|---|---|---|
| Backend VM | TCP 514 | Remote logging |
| Database VM | TCP 514 | Remote logging |
| Backend VM | TCP 22222 | SSH administration |

The firewall configuration limits unnecessary communication between virtual machines.

All virtual machines share the same private virtual network. Communication restrictions are enforced through host-based firewalls rather than separate VLANs.

The active rules can be inspected using:

```bash
sudo ufw status verbose
```

---

## 18. System Service Management

systemd is used to manage background services.

Services configured through systemd can run independently of interactive terminal sessions and can be configured to start automatically.

### 18.1 Backend Service

The backend service is named:

```text
bookshelf-backend.service
```

The service runs the Node.js application under a non-root user account.

It is configured to restart following application failures.

Useful administration commands include:

```bash
sudo systemctl status bookshelf-backend
sudo systemctl restart bookshelf-backend
sudo systemctl stop bookshelf-backend
sudo systemctl start bookshelf-backend
```

### 18.2 Database Service

MongoDB runs through the following service:

```text
mongod.service
```

Useful commands include:

```bash
sudo systemctl status mongod
sudo systemctl restart mongod
```

### 18.3 Email Relay Service

The email relay runs through:

```text
bookshelf-mail-relay.service
```

Useful commands include:

```bash
sudo systemctl status bookshelf-mail-relay
sudo systemctl restart bookshelf-mail-relay
```

### 18.4 Logging Service

rsyslog runs through:

```text
rsyslog.service
```

Useful commands include:

```bash
sudo systemctl status rsyslog
sudo systemctl restart rsyslog
```

### 18.5 Frontend Service

The frontend is served using Vite.

The current manual startup command is:

```bash
cd ~/Bookshelf
npm run dev -- --host 0.0.0.0
```

A dedicated systemd service for Vite is planned to improve automatic startup and deployment reliability.

---

## 19. Centralized Logging

BookShelf uses a dedicated logging VM to collect system and application logs.

Centralized logging allows administrators to inspect events from multiple servers without separately searching every virtual machine.

### 19.1 System Logging

Ubuntu uses systemd-journald to collect system and service messages.

System logs can include:

- Service startup events
- Service failures
- SSH activity
- Authentication events
- System warnings
- Firewall events when logging is enabled

The backend and database VMs use rsyslog to forward system messages to the logging VM.

### 19.2 Remote Log Forwarding

Remote logs are transmitted over TCP port 514.

```text
Backend VM -------- TCP 514 --------+
                                    |
                                    v
                               Logging VM
                                    ^
                                    |
Database VM ------- TCP 514 --------+
```

TCP provides reliable transport compared with connectionless UDP forwarding, although the current implementation does not encrypt syslog traffic.

### 19.3 Log Organization

Remote logs are stored under:

```text
/var/log/remote/
```

Logs are organized according to the source IP address and application name.

Example directory structure:

```text
/var/log/remote/
├── 192.168.91.20/
│   ├── bookshelf-backend.log
│   └── bookshelf-test.log
└── 192.168.91.30/
    └── bookshelf-test.log
```

Additional files may be generated depending on system activity and rsyslog configuration.

### 19.4 Custom Application Logging

The backend contains a reusable logging module:

```text
utils/logger.js
```

The logger generates readable messages containing:

- Timestamp
- Severity level
- Event category
- Event description

The supported severity levels are:

| Level | Purpose |
|---|---|
| INFO | Successful operations and normal activity |
| WARN | Rejected requests and suspicious activity |
| ERROR | Application or service failures |

### 19.5 Application Log Examples

```text
[2026-12-10T03:12:23.179Z] [INFO] [READING_LIST] Book added.

[2026-12-10T03:13:01.000Z] [INFO] [READING_LIST] Book removed.

[2026-12-10T03:13:15.000Z] [INFO] [LOGOUT] Logout requested.
```

Expected login verification messages include:

```text
[INFO] [2FA] Login code sent.

[WARN] [2FA] Incorrect login code.

[INFO] [2FA] Login verification successful.

[INFO] [LOGIN] Login successful.
```

These examples illustrate the log format and event categories.

Passwords, verification codes, JWTs, and secret credentials must not be included in logs.

### 19.6 Viewing Centralized Logs

Administrators can connect to the logging VM through the backend.

From the frontend:

```bash
ssh -p 22222 isaac@192.168.91.20
```

From the backend:

```bash
ssh -p 22222 isaac@192.168.91.40
```

View application logs:

```bash
sudo tail -f /var/log/remote/192.168.91.20/bookshelf-backend.log
```

List available remote log files:

```bash
sudo find /var/log/remote -type f
```

View backend service logs locally:

```bash
sudo journalctl -u bookshelf-backend -n 30 --no-pager
```

View MongoDB service logs locally on the database VM:

```bash
sudo journalctl -u mongod -n 30 --no-pager
```

### 19.7 Log Rotation

Log rotation prevents continuously growing log files from consuming excessive disk space.

The intended log rotation policy is:

- Rotate centralized logs daily.
- Retain seven rotated copies.
- Compress older logs.
- Maintain appropriate file ownership and permissions.

The active configuration and rotation schedule must be validated during final deployment testing.

### 19.8 Logging Scope

Centralized forwarding from the backend and database servers has been demonstrated.

Custom reading list and logout events have also been observed on the logging server.

Frontend service logs remain available through local systemd journals. Centralized forwarding of frontend logs and MongoDB's dedicated log file should not be assumed unless separately configured and verified.

---

## 20. Source Control and Project Management

### 20.1 Git

Git is used to track application source code and configuration changes.

Changes are committed throughout development rather than waiting until the end of each milestone.

Typical Git operations include:

```bash
git status
git add <file>
git commit -m "Describe the implemented change"
git push origin HEAD
```

### 20.2 GitHub

The project repository contains the frontend application, backend source code, email relay source code, documentation, and infrastructure configuration files.

The frontend VM maintains the primary Git working directory:

```text
~/Bookshelf
```

Backend source files are transferred to the frontend using SCP before being committed.

Private credentials, installed dependency directories, and generated log files are excluded from version control.

### 20.3 Repository Structure

```text
Bookshelf/
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── AuthContext.jsx
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── BookCard.jsx
│   ├── FeaturedBooks.jsx
│   ├── SearchResults.jsx
│   ├── api.js
│   └── booksApi.js
├── backend/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── package-lock.json
├── bookshelf-mail-relay/
├── infrastructure/
├── docs/
│   └── infrastructure.md
├── package.json
├── package-lock.json
├── vite.config.js
└── .gitignore
```

This structure summarizes the main project components and does not list every source file.

### 20.4 Trello

Trello is used to organize development tasks.

The working board separates tasks into categories such as:

- To Do
- In Progress
- Completed

Cards represent major development objectives and contain smaller implementation tasks.

Completed tasks are updated as development progresses.

---

## 21. Project Milestones

### Milestone 1 — Frontend Development

The first milestone established the frontend application and initial development environment.

Major accomplishments:

- Selected the BookShelf project concept.
- Established the visual design.
- Created the React and Vite application.
- Implemented the homepage.
- Implemented the login page.
- Implemented the registration page.
- Added frontend form validation.
- Configured the frontend virtual machine.
- Made the website accessible from the Windows host.
- Established GitHub version control.
- Organized development tasks in Trello.

### Milestone 2 — Backend and Database Infrastructure

The second milestone established the full-stack application architecture.

Major accomplishments:

- Created the backend Ubuntu Server VM.
- Created the database Ubuntu Server VM.
- Configured the private VMware network.
- Assigned static IP addresses.
- Configured SSH administration.
- Configured UFW firewalls.
- Installed Node.js and Express.
- Installed MongoDB.
- Enabled database authentication.
- Established backend-to-database communication.
- Implemented user registration.
- Implemented bcrypt password hashing.
- Implemented JWT session management.
- Connected frontend authentication to the backend.
- Added backend input validation.
- Added HTTP security headers.
- Added authentication rate limiting.
- Configured backend service management.
- Established basic system logging.

### Milestone 3 — Application Features and Security

The third milestone focused on completing the application's features and expanding infrastructure security.

Major development objectives:

- Integrate the Open Library API.
- Implement book search.
- Implement sorting and filtering.
- Implement rotating featured books.
- Implement persistent personal reading lists.
- Implement registration email verification.
- Create the frontend email relay.
- Implement email-based two-step login authentication.
- Create the centralized logging VM.
- Configure remote system log forwarding.
- Implement custom application logging.
- Configure log rotation and retention.
- Complete infrastructure documentation.
- Perform final deployment and security testing.

---

## 22. Application Deployment

### 22.1 Startup Procedure

The recommended startup order is:

1. Start the logging VM.
2. Start the database VM.
3. Start the backend VM.
4. Start the frontend VM.

This ensures that supporting infrastructure is available before the application begins processing requests.

### 22.2 Verify Logging Service

On the logging VM:

```bash
systemctl is-active rsyslog
```

### 22.3 Verify Database Service

On the database VM:

```bash
systemctl is-active mongod
systemctl is-active rsyslog
```

### 22.4 Verify Backend Service

On the backend VM:

```bash
systemctl is-active bookshelf-backend
systemctl is-active rsyslog
```

### 22.5 Verify Email Relay

On the frontend VM:

```bash
systemctl is-active bookshelf-mail-relay
```

### 22.6 Start the Frontend

On the frontend VM:

```bash
cd ~/Bookshelf
npm run dev -- --host 0.0.0.0
```

### 22.7 Access the Website

From the Windows host, open:

```text
http://192.168.91.10:5173/
```

### 22.8 Backend Health Check

From the frontend VM:

```bash
curl -i http://192.168.91.20:3000/api/health
```

To test the Vite API proxy:

```bash
curl -i http://localhost:5173/api/health
```

A successful response should indicate that the backend is available and connected to MongoDB.

---

## 23. Testing and Validation

The following tests define the final application acceptance criteria.

Individual results should be recorded after testing.

### 23.1 Functional Testing

| Test | Expected result |
|---|---|
| Open homepage | Website loads successfully |
| Search for a book | Relevant results appear |
| Apply search filters | Results reflect selected filters |
| Refresh featured books | Featured selection can change |
| Register an account | Account is created |
| Register duplicate email | Request is rejected |
| Verify email address | Account becomes verified |
| Log in with incorrect password | Login is rejected |
| Log in with unverified account | Login is rejected |
| Log in with correct credentials | Login code is delivered |
| Enter incorrect login code | Verification is rejected |
| Enter correct login code | User is authenticated |
| Refresh authenticated page | Session is restored |
| Add book to reading list | Book is stored |
| Add duplicate book | Duplicate record is prevented |
| Remove saved book | Book is removed |
| Log out | Session cookie is cleared |

### 23.2 Security Testing

| Test | Expected result |
|---|---|
| Submit malformed JSON | Request is rejected |
| Submit NoSQL operator objects as credentials | Request is rejected |
| Access reading list without authentication | HTTP 401 |
| Access protected endpoint before login verification | HTTP 401 |
| Reuse consumed login challenge | Request is rejected |
| Submit expired login code | Request is rejected |
| Exceed login challenge attempts | Challenge is rejected |
| Exceed authentication rate limit | HTTP 429 |
| Connect directly to database from frontend | Connection is blocked |
| Connect to backend API directly from Windows | Connection is blocked |
| Inspect stored passwords | Password hashes are present |
| Inspect repository | Private credentials are excluded |

### 23.3 Infrastructure Testing

| Test | Expected result |
|---|---|
| Frontend-to-backend connectivity | Successful |
| Backend-to-database connectivity | Successful |
| Backend-to-logging connectivity | Successful |
| Database-to-logging connectivity | Successful |
| Backend-to-email-relay connectivity | Successful |
| Database authentication | Successful |
| Backend service restart | Application recovers |
| Centralized system logging | Remote logs appear |
| Centralized application logging | Custom events appear |
| Log rotation validation | Configuration passes validation |
| Full virtual machine restart | Application can be restored |

### 23.4 NoSQL Injection Test

The following request tests whether authentication rejects objects supplied in place of normal credentials:

```bash
curl -i -X POST http://localhost:5173/api/auth/login \
-H "Content-Type: application/json" \
-d '{"email":{"$ne":null},"password":{"$ne":null}}'
```

The expected response is HTTP 400.

---

## 24. Troubleshooting

### Website Does Not Load

Check whether Vite is running:

```bash
ss -lntp | grep 5173
```

Restart Vite if necessary:

```bash
cd ~/Bookshelf
npm run dev -- --host 0.0.0.0
```

### Backend Is Unavailable

Check the backend service:

```bash
sudo systemctl status bookshelf-backend
```

Inspect recent logs:

```bash
sudo journalctl -u bookshelf-backend -n 50 --no-pager
```

### Database Connection Fails

Check MongoDB:

```bash
sudo systemctl status mongod
```

Inspect the listening port:

```bash
sudo ss -lntp | grep 27017
```

Verify the firewall and database authentication configuration.

### Verification Emails Are Not Delivered

On the frontend VM:

```bash
sudo systemctl status bookshelf-mail-relay
```

```bash
sudo journalctl -u bookshelf-mail-relay -n 30 --no-pager
```

Check the relay configuration, SMTP connectivity, shared secret, and email provider credentials without exposing their values.

### Centralized Logs Are Missing

Check rsyslog on the source and destination servers:

```bash
sudo systemctl status rsyslog
```

Validate rsyslog configuration:

```bash
sudo rsyslogd -N1
```

Check whether the logging server is listening:

```bash
sudo ss -lntp | grep 514
```

Inspect firewall rules and log directory permissions.

### Network Connectivity Problems

Useful commands include:

```bash
ip addr
ip route
ping -c 4 <destination-ip>
sudo ufw status verbose
```

These commands help identify incorrect IP addresses, routing problems, and firewall restrictions.

---

## 25. Known Limitations and Future Improvements

BookShelf is designed as an academic full-stack project operating within a controlled virtual network.

Potential improvements include:

### HTTPS

The current application uses HTTP within the private network.

HTTPS would encrypt passwords, session cookies, verification codes, and application requests during transmission.

### Production Frontend Hosting

Vite is currently used as the frontend development server.

A production deployment would benefit from a production-oriented web serving configuration.

### Stronger Multi-Factor Authentication

Email-based two-step authentication could be replaced or supplemented with TOTP authenticator applications, passkeys, or hardware security keys.

### Session Revocation

A centralized session store or token revocation mechanism could invalidate previously issued sessions before their expiration.

### Distributed Rate Limiting

A persistent rate-limiting store could maintain counters across backend restarts and multiple application instances.

### Encrypted Logging

TLS could be used to protect syslog messages transmitted between virtual machines.

### Expanded Logging Coverage

Additional log forwarding could include frontend service logs, dedicated MongoDB log files, and more detailed application performance metrics.

### Automated Deployment

Startup automation, deployment scripts, and automated testing could simplify future application updates.

### Database Backups

Scheduled MongoDB backups and documented restoration procedures could improve data recovery.

### Monitoring

Additional monitoring tools could track service availability, memory usage, CPU utilization, and disk capacity.

---

## 26. AI Usage Documentation

ChatGPT was used as a development assistance tool throughout the BookShelf project.

AI assistance included:

- Planning application architecture
- Developing frontend components
- Configuring private networking
- Troubleshooting SSH and firewall rules
- Developing backend API endpoints
- Implementing database schemas
- Implementing authentication and security controls
- Configuring email verification
- Configuring centralized logging
- Troubleshooting application errors
- Preparing technical documentation

AI-generated suggestions were applied and adapted during development.

The developer remains responsible for reviewing, testing, understanding, and validating the implemented code and infrastructure.

---

## 27. Conclusion

BookShelf demonstrates the development and deployment of a distributed full-stack web application.

The project combines frontend development, backend programming, database management, external API integration, authentication, networking, virtualization, system administration, and centralized logging.

Separating the application across four virtual machines provides a practical demonstration of infrastructure organization and restricted communication between system components.

The project also demonstrates the importance of password protection, input validation, database authentication, firewall configuration, secure secret management, additional login verification, and application monitoring.

BookShelf provides a foundation that can be expanded with additional application features, stronger authentication methods, automated deployment, and production-level security controls.
