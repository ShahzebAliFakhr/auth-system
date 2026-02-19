# Authentication API - Postman / API Testing Guide

Base URL (Local): http://localhost:5000/api/auth

## Register User

URL: /register  
Method: POST  
Body (JSON):

{
  "name": "Example",
  "email": "example@yourdomain.com",
  "password": "Test1234"
}

Response (201):

{
  "message": "Registered successfully"
}

## Login

URL: /login
Method: POST
Body (JSON):

{
  "email": "example@yourdomain.com",
  "password": "Test1234",
  "remember": true
}

Response (200):

{
  "message": "Login success"
}

Note: Cookies accessToken & refreshToken are automatically set. Use them for protected routes.

## Forgot Password

URL: /forgot-password
Method: POST
Body (JSON):

{
  "email": "example@yourdomain.com"
}

Response (200):

{
  "message": "Reset link sent successfully"
}
Note: Check console or email for reset token link.

## Reset Password

URL: /reset-password
Method: POST
Body (JSON):

{
  "token": "<token_from_email>",
  "password": "NewPassword123"
}

Response (200):

{
  "message": "Password reset success"
}

## Logout

URL: /logout
Method: POST
Response (200):

{
  "message": "Logged out"
}

Note: Clears cookies accessToken & refreshToken.

## Profile (Protected Route)

URL: /profile
Method: GET
Headers: Must include valid accessToken cookie from login
Response (200):

{
  "id": 1,
  "name": "Example",
  "email": "example@yourdomain.com"
}