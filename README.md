# ParkWise - Smart Parking Management System

ParkWise is a full-stack web application developed to make parking management easier through online slot booking, QR-based check-in, automated booking management, and parking occupancy prediction.

## About the Project

The application provides a platform for users, administrators, and parking officers to manage parking activities.

Users can book available parking slots, manage their bookings, scan QR codes for check-in, and view parking charges based on their parking duration.

## Features

- User registration and login
- Parking slot booking
- QR code generation and scanning
- Booking history and cancellation
- Automatic cancellation of no-show bookings
- Parking fee calculation based on duration
- Parking check-in and check-out
- Admin and parking officer modules
- Parking occupancy prediction

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, JSX, CSS |
| Backend | Java 17, Spring Boot |
| Database | PostgreSQL |
| Build Tool | Maven |
| API | REST APIs |
| QR Code Generation | ZXing |
| QR Code Scanning | html5-qrcode |
| Version Control | Git, GitHub |

## System Architecture

The application uses a full-stack architecture in which the React frontend communicates with the Spring Boot backend through REST APIs. PostgreSQL is used to store application data.

```text
React.js Frontend
       |
       | REST APIs
       |
Spring Boot Backend
       |
       | Database Operations
       |
   PostgreSQL


## Project Structure
```text

ParkWise-Web-Based-Application/
|
|-- ParkwiseFrontend/
|   |-- public/
|   |-- src/
|   |-- package.json
|   |-- vite.config.js
|
|-- ParkWise-Backend-main/
|   |-- ParkWise_system-main/
|       |-- src/
|       |-- pom.xml
|
|-- .gitignore
|-- README.md

### Backend Configuration

1. Navigate to the backend resources directory.
2. Copy `application-example.properties`.
3. Rename the copied file to `application.properties`.
4. Update the PostgreSQL database name, username, and password.
5. Configure your own JWT secret and admin credentials.
6. Start the Spring Boot backend.

**Note:** Never commit personal database credentials, admin passwords, or JWT secrets to GitHub.
## Installation and Setup

### Prerequisites

- Java 17
- Node.js and npm
- PostgreSQL
- Maven
