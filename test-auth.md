# Authentication API Test Guide

## Environment Variables Required
Make sure you have these environment variables set:
- `JWT_ACCESS_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `DATABASE_URL` - PostgreSQL connection string (or individual DB_* variables)

## Test Endpoints

### 1. Signup
```bash
POST http://localhost:3001/auth/signup
Content-Type: application/json

{
  "name": "Test User",
  "phone": "+966501234567",
  "password": "password123"
}
```

Expected Response:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2. Login
```bash
POST http://localhost:3001/auth/login
Content-Type: application/json

{
  "phone": "+966501234567",
  "password": "password123"
}
```

Expected Response:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Protected Route Test
```bash
GET http://localhost:3001/auth/me
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Expected Response:
```json
{
  "userId": "user-uuid",
  "phone": "+966501234567"
}
```

### 4. Refresh Token
```bash
POST http://localhost:3001/auth/refresh
Authorization: Bearer YOUR_REFRESH_TOKEN
```

Expected Response:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 5. Logout
```bash
POST http://localhost:3001/auth/logout
Authorization: Bearer YOUR_ACCESS_TOKEN
```

Expected Response:
```json
{
  "success": true
}
```

## Common Issues Fixed:

1. ✅ **Field Name Consistency**: Changed `email` to `phone` throughout the authentication flow
2. ✅ **DTO Validation**: Updated LoginDto to use phone validation
3. ✅ **JWT Payload**: Updated to include `phone` instead of `email`
4. ✅ **Service Methods**: Renamed `findByEmail` to `findByPhone` for consistency
5. ✅ **Error Messages**: Improved error messages for better user experience
6. ✅ **Entity Configuration**: Fixed enum column definition

## Security Features:

- ✅ Password hashing with bcrypt (salt rounds: 10)
- ✅ JWT access tokens (15 minutes expiry)
- ✅ JWT refresh tokens (7 days expiry)
- ✅ Refresh token rotation (new refresh token on each refresh)
- ✅ Secure logout (nullifies refresh token)
- ✅ Input validation with class-validator
- ✅ CORS enabled for frontend integration
