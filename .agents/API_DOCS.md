# MedConnect Egypt - API Documentation

## Base URL
`http://localhost:3000/api` (Development)

## Authentication
All endpoints require JWT authentication unless specified otherwise.

## Database Schema

### Users Table
```typescript
interface User {
  id: string (UUID);
  email: string (unique);
  phone: string | null;
  password: string (hashed);
  role: 'doctor' | 'secretary' | 'admin' | 'lab_technician';
  firstName: string | null;
  lastName: string | null;
  specialty: string | null;
  clinicName: string | null;
  clinicAddress: string | null;
  licenseNumber: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

### Patients Table
```typescript
interface Patient {
  id: string (UUID);
  nationalIdHash: string (SHA-256 hash for indexing);
  nationalIdEncrypted: Buffer (AES-256 encrypted);
  nationalIdSalt: string;
  firstName: string | null;
  lastName: string | null;
  dateOfBirth: Date | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  bloodType: string | null;
  allergies: string | null;
  chronicConditions: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

### Referrals Table
```typescript
interface Referral {
  id: string (UUID);
  referralCode: string (unique);
  referringDoctorId: string (UUID);
  specialistId: string (UUID);
  patientId: string (UUID);
  status: 'draft' | 'pending' | 'confirmed' | 'completed' | 'cancelled';
  reason: string | null;
  notes: string | null;
  prescriptionImageUrl: string | null;
  discountCode: string | null;
  discountAmount: number | null;
  appointmentDate: Date | null;
  checkInDate: Date | null;
  checkInLocation: string | null; // Geolocation data
  checkInSecretaryId: string | null;
  commissionAmount: number | null;
  commissionStatus: string | null;
  createdAt: Date;
  updatedAt: Date;
}
```

## API Endpoints

### Authentication

#### POST /auth/register
Register a new user

**Request Body:**
```json
{
  "email": "string",
  "password": "string",
  "role": "doctor|secretary|admin|lab_technician",
  "firstName": "string",
  "lastName": "string",
  "phone": "string",
  "specialty": "string", // for doctors
  "clinicName": "string",
  "clinicAddress": "string",
  "licenseNumber": "string"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "string",
    "email": "string",
    "role": "string",
    "firstName": "string",
    "lastName": "string"
  }
}
```

#### POST /auth/login
Login and get JWT token

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "accessToken": "string",
  "user": {
    "id": "string",
    "email": "string",
    "role": "string",
    "firstName": "string",
    "lastName": "string"
  }
}
```

### Patients

#### POST /patients
Create a new patient

**Request Body:**
```json
{
  "nationalId": "string", // Will be encrypted
  "firstName": "string",
  "lastName": "string",
  "dateOfBirth": "string",
  "gender": "string",
  "phone": "string",
  "email": "string",
  "address": "string",
  "bloodType": "string",
  "allergies": "string",
  "chronicConditions": "string"
}
```

**Response:**
```json
{
  "message": "Patient created successfully",
  "patient": {
    "id": "string",
    "firstName": "string",
    "lastName": "string",
    "dateOfBirth": "string",
    "gender": "string"
  }
}
```

#### GET /patients/:id
Get patient details

**Response:**
```json
{
  "id": "string",
  "firstName": "string",
  "lastName": "string",
  "dateOfBirth": "string",
  "gender": "string",
  "phone": "string",
  "email": "string",
  "address": "string",
  "bloodType": "string",
  "allergies": "string",
  "chronicConditions": "string",
  "createdAt": "string",
  "updatedAt": "string"
}
```

### Referrals

#### POST /referrals
Create a new referral

**Request Body:**
```json
{
  "patientId": "string",
  "specialistId": "string",
  "reason": "string",
  "notes": "string",
  "prescriptionImageUrl": "string",
  "discountCode": "string",
  "discountAmount": "number",
  "appointmentDate": "string"
}
```

**Response:**
```json
{
  "message": "Referral created successfully",
  "referral": {
    "id": "string",
    "referralCode": "string",
    "status": "draft",
    "patient": {
      "id": "string",
      "firstName": "string",
      "lastName": "string"
    },
    "specialist": {
      "id": "string",
      "firstName": "string",
      "lastName": "string",
      "specialty": "string"
    },
    "createdAt": "string"
  }
}
```

#### GET /referrals
Get all referrals for the current user

**Query Parameters:**
- `status`: Filter by status (draft, pending, confirmed, completed, cancelled)
- `role`: Filter by role (referring, specialist)

**Response:**
```json
{
  "data": [
    {
      "id": "string",
      "referralCode": "string",
      "status": "string",
      "reason": "string",
      "notes": "string",
      "patient": {
        "id": "string",
        "firstName": "string",
        "lastName": "string"
      },
      "referringDoctor": {
        "id": "string",
        "firstName": "string",
        "lastName": "string",
        "specialty": "string"
      },
      "specialist": {
        "id": "string",
        "firstName": "string",
        "lastName": "string",
        "specialty": "string"
      },
      "createdAt": "string",
      "updatedAt": "string"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 10
}
```

#### PATCH /referrals/:id/check-in
Check-in a patient for a referral

**Request Body:**
```json
{
  "location": {
    "latitude": "number",
    "longitude": "number",
    "accuracy": "number"
  },
  "secretaryId": "string"
}
```

**Response:**
```json
{
  "message": "Patient checked in successfully",
  "referral": {
    "id": "string",
    "status": "confirmed",
    "checkInDate": "string",
    "checkInLocation": "string",
    "checkInSecretary": {
      "id": "string",
      "firstName": "string",
      "lastName": "string"
    }
  }
}
```

## Geofencing & Bypass Protection

### Geofencing Logic
- All check-ins must occur within the physical clinic coordinates
- GPS verification is performed using the `checkInLocation` field
- Anomaly detection prevents impossible check-in patterns

### Bypass Protection
- Patient discount codes enforce app usage
- Secretary incentive system with loyalty points
- Pattern analysis for unusual referral patterns
- Peer reporting system for suspicious behavior

## Error Responses

### Standard Error Format
```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "Bad Request",
  "timestamp": "2024-06-15T10:30:00.000Z",
  "path": "/api/endpoint"
}
```

### Common Error Codes
- `400`: Bad Request
- `401`: Unauthorized
- `403`: Forbidden
- `404`: Not Found
- `409`: Conflict (e.g., duplicate email)
- `500`: Internal Server Error

## Rate Limiting
- All endpoints are rate limited to prevent abuse
- Standard limit: 100 requests per minute per IP
- Auth endpoints: 10 requests per minute per IP

## Caching
- Redis caching is implemented for frequently accessed data
- Cache TTL: 5 minutes for most queries, 1 hour for static data

## Webhooks
- Lab results: `POST /webhooks/lab-results`
- Payment notifications: `POST /webhooks/payments`

## Security
- All sensitive data is encrypted at rest
- National IDs use AES-256 encryption
- JWT tokens with short expiration (15 minutes)
- Refresh tokens with longer expiration (7 days)
- Rate limiting and DDoS protection
- Input validation and sanitization
