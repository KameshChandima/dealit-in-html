# DealIT Frontend-Backend API Mapping

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                          │
│                    localhost:3000                               │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ src/lib/api.ts                                           │   │
│  │ - Central API client                                     │   │
│  │ - Token management (localStorage)                        │   │
│  │ - User context handling                                  │   │
│  │ - Error handling                                         │   │
│  └──────────────────────────────────────────────────────────┘   │
│                         │                                        │
│            HTTP/HTTPS Fetch Requests                            │
│                         │                                        │
└─────────────────────────┼────────────────────────────────────────┘
                          │
                          ▼
        ┌─────────────────────────────────────┐
        │   BACKEND API SERVER                │
        │   localhost:8000 (default)          │
        │   (NEXT_PUBLIC_API_BASE_URL)        │
        └─────────────────────────────────────┘
```

---

## Communication Flow

### Headers Sent by Frontend

1. **Standard Headers** (all requests):
   - `Content-Type: application/json` (except FormData)
   - `X-User-Id`: User's UUID
   - `X-User-Email`: User's email
   - `X-User-Name`: User's display name

2. **Authentication Headers** (authenticated requests):
   - `Authorization: Bearer ${token}` (JWT token from localStorage)

3. **Optional Headers**:
   - `Idempotency-Key`: For idempotent operations

---

## API Endpoints Map

### Base Configuration
- **Base URL**: `http://localhost:8000` (configurable via `NEXT_PUBLIC_API_BASE_URL`)
- **Two Main Client Types**:
  - `apiFetch()`: No bearer token, includes user context headers
  - `apiFetchWithAuth()`: Includes bearer token from localStorage

---

## 1️⃣ AUTHENTICATION APIs (`/auth/v1`)

### Endpoint: `POST /auth/v1/user/register`
**Frontend Function**: `registerUser(data)`
```typescript
Request Body:
{
  mobile: string;
  password: string;
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  postalCode: string;
}

Response:
{
  payload: {
    token: string;  // JWT token - stored in localStorage
    // ... user data
  }
}
```
**Auth Required**: ❌ No
**Use Case**: Full registration with profile details

---

### Endpoint: `POST /auth/v1/user/quick-register`
**Frontend Function**: `quickRegisterUser(data)`
```typescript
Request Body:
{
  mobile: string;
}

Response:
{
  // OTP sent to mobile, requires verification
}
```
**Auth Required**: ❌ No
**Use Case**: Quick registration with only mobile number

---

### Endpoint: `POST /auth/v1/user/verify-otp`
**Frontend Function**: `verifyOTPAndRegister(data)`
```typescript
Request Body:
{
  mobile: string;
  otp: string;
}

Response:
{
  payload: {
    token: string;  // JWT token - stored in localStorage
    // ... user data
  }
}
```
**Auth Required**: ❌ No
**Use Case**: Verify OTP after quick registration

---

### Endpoint: `POST /auth/v1/user/login`
**Frontend Function**: `loginUser(data)`
```typescript
Request Body:
{
  mobile: string;
  password: string;
}

Response:
{
  payload: {
    token: string;  // JWT token - stored in localStorage
    // ... user data
  }
}

Error Cases:
- Account locked: "Account locked due to too many failed login attempts"
- Sets: ACCOUNT_LOCKED_KEY in localStorage
```
**Auth Required**: ❌ No
**Use Case**: User login with mobile and password

---

## 2️⃣ USER APIs (`/user/v1`)

### Endpoint: `POST /user/v1/user/complete-profile`
**Frontend Function**: `completeUserProfile(data)`
```typescript
Request Body:
{
  firstName: string;
  lastName: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  district: string;
  postalCode: string;
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Complete profile for quick-registered users

---

### Endpoint: `PATCH /user/v1/update-user`
**Frontend Function**: `updateUserProfile(data)`
```typescript
Request Body:
{
  firstName?: string;
  lastName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  postalCode?: string;
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Update user profile information

---

### Endpoint: `PATCH /user/v1/change-password`
**Frontend Function**: `changeUserPassword(data)`
```typescript
Request Body:
{
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Change user password

---

### Endpoint: `GET /user/v1/current-user`
**Frontend Function**: `getCurrentUser()`
```typescript
Response:
{
  payload: {
    userId: string;
    mobile: string;
    firstName: string;
    lastName: string;
    email: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    district: string;
    postalCode: string;
    // ... other user fields
  }
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Fetch current user details

---

## 3️⃣ ADMIN APIs (`/admin/v1`)

### Endpoint: `GET /admin/v1/users?page={page}&size={size}`
**Frontend Function**: `getAllUsers(page, size)`
```typescript
Response:
{
  payload: {
    users: Array<User>;
    totalCount: number;
    page: number;
    size: number;
  }
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Paginated list of all users (admin only)

---

### Endpoint: `GET /admin/v1/users/{mobile}`
**Frontend Function**: `getUserByMobile(mobile)`
```typescript
Response:
{
  payload: {
    // User details
  }
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Get specific user by mobile number

---

### Endpoint: `PATCH /admin/v1/users/{mobile}`
**Frontend Function**: `adminUpdateUser(mobile, data)`
```typescript
Request Body:
{
  firstName?: string;
  lastName?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  postalCode?: string;
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Admin update user details

---

### Endpoint: `DELETE /admin/v1/users/{mobile}`
**Frontend Function**: `adminDeleteUser(mobile)`
```typescript
Response:
{
  payload: {
    success: boolean;
  }
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Admin delete user account

---

### Endpoint: `PATCH /admin/v1/users/{mobile}/unlock`
**Frontend Function**: `adminUnlockUser(mobile)`
```typescript
Response:
{
  payload: {
    success: boolean;
  }
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Admin unlock locked user account

---

### Endpoint: `PATCH /admin/v1/users/{mobile}/role`
**Frontend Function**: `adminUpdateUserRole(mobile, role)`
```typescript
Request Body:
{
  role: string;  // e.g., "ADMIN", "USER", "MODERATOR"
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Admin update user role

---

## 4️⃣ SUPPORT TICKET APIs (`/support/v1`)

### Endpoint: `POST /support/v1/ticket`
**Frontend Function**: `createAccountUnlockTicket(mobile, data)`
```typescript
Request Body:
{
  mobile: string;
  ticketType: string;        // Default: "ACCOUNT_UNLOCK"
  description: string;       // Default: "Account unlock request"
  category: string;          // Default: "Account Security"
  priority: string;          // Default: "HIGH"
}
```
**Auth Required**: ✅ Yes (Bearer Token)
**Use Case**: Create support ticket (account unlock, etc.)

---

## 5️⃣ RESOURCE/FILE APIs (`/resource`)

### Endpoint: `GET /resource?file={filename}&token={token}&expires={timestamp}`
**Frontend Function**: `resolveMediaUrl(path)`
```
Response: File content (image, video, PDF, etc.)

Security:
- HMAC-SHA256 signature validation
- Expiration timestamp check
- Safe filename validation
- No path traversal allowed
```
**Auth Required**: ❌ No (signed URL)
**Use Case**: Serve media files securely

---

## Local Storage Management

| Key | Purpose | Value |
|-----|---------|-------|
| `dealit_auth_token` | JWT authentication token | Bearer token |
| `dealit_mobile` | Current user's mobile | Phone number |
| `dealit_logged_in` | Login status flag | "1" or "0" |
| `dealit_user_id` | User UUID | UUID string |
| `dealit_user_email` | User email | Email string |
| `dealit_user_name` | User display name | Name string |
| `dealit_account_locked_{mobile}` | Account lock status | "true" or not set |

---

## Error Handling

### Response Error Structure
```typescript
Error Response:
{
  detail: string;  // Error message
}

Frontend Handler:
- Extracts `detail` field for error message
- Falls back to response status code
- Throws formatted error
```

### Account Lock Detection
```typescript
If error message contains:
- "locked"
- "account blocked"
- "5 attempts"

Then: Sets account as locked in localStorage
```

---

## Authentication Flow

### Registration Flow
```
1. User clicks "Sign Up"
   ↓
2. Frontend: POST /auth/v1/user/register
   ├─ Send: mobile, password, name, address
   ├─ Auth Required: No
   └─ Receive: token
   ↓
3. Frontend: setToken(response.payload.token, mobile)
   └─ Store in localStorage
   ↓
4. Frontend: setLoggedIn(true)
   ↓
5. User context auto-generated if not exists
```

### Login Flow
```
1. User enters credentials
   ↓
2. Frontend: POST /auth/v1/user/login
   ├─ Send: mobile, password
   ├─ Auth Required: No
   └─ Receive: token
   ↓
3. Frontend: setToken(response.payload.token, mobile)
   ↓
4. Frontend: setLoggedIn(true)
   ↓
5. All subsequent requests include: Authorization: Bearer {token}
```

### Subsequent Requests Flow
```
1. Any authenticated API call
   ↓
2. Frontend: getToken() from localStorage
   ↓
3. Add header: Authorization: Bearer {token}
   ↓
4. Backend validates token
   ├─ Valid: Process request
   └─ Invalid: Return 401
```

---

## Environment Configuration

### Development
```bash
# .env.local or default
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### Production
```bash
NEXT_PUBLIC_API_BASE_URL=https://api.dealit.com
```

---

## Frontend Components Using APIs

| Component | API Calls |
|-----------|-----------|
| LoginPopup | `loginUser()`, `setToken()`, `setLoggedIn()` |
| SignupPopup | `registerUser()`, `quickRegisterUser()`, `verifyOTPAndRegister()` |
| ProfileContent | `getCurrentUser()`, `updateUserProfile()`, `changeUserPassword()` |
| ProfileCompletionModal | `completeUserProfile()`, `checkProfileCompletion()` |
| Admin Dashboard | `getAllUsers()`, `getUserByMobile()`, `adminUpdateUser()`, `adminDeleteUser()`, `adminUnlockUser()`, `adminUpdateUserRole()` |
| SupportTicketModal | `createAccountUnlockTicket()` |
| AccountLockedModal | `createAccountUnlockTicket()` |

---

## API Response Structure

All API responses follow this structure:
```typescript
{
  payload: T;              // Response data
  success?: boolean;       // Operation success
  message?: string;        // Optional message
  error?: string;          // Optional error details
}
```

---

## Notes

- **Token Persistence**: Token remains in localStorage until explicitly cleared
- **User Context**: Generated client-side with UUID for anonymous users
- **Idempotency**: Optional header support for duplicate request prevention
- **Error Messages**: Backend returns detail field with error explanation
- **Media Files**: Served through signed URLs with expiration
- **CORS**: Backend should allow frontend domain

