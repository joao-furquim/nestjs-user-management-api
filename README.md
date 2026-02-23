# 🚀 nestjs-user-management-api

A RESTful API built with **NestJS**, **Prisma**, and **PostgreSQL** for managing users and their credentials.

This project was developed as a technical challenge focusing on clean architecture, code quality, validation, pagination, and proper separation of concerns.

---

## 🧠 Overview

The API provides full CRUD operations for users, with:

- Credential isolation (password stored in a separate table)
- Password hashing with bcrypt
- Request validation
- Pagination support
- Swagger documentation
- Unit testing (Service & Controller)
- Repository pattern abstraction

---

## 🛠 Tech Stack

- **NestJS**
- **Prisma ORM**
- **PostgreSQL**
- **Swagger (OpenAPI)**
- **Jest**
- **ESLint + Prettier**
- **TypeScript**

---

## 🏗 Architecture

This project follows a layered architecture:

```
Controller → Service → Repository → Prisma
```

### Layers

- **Controller**
  - Handles HTTP requests and responses
- **Service**
  - Business logic and validation rules
- **Repository**
  - Database access abstraction
- **DTOs**
  - Input and output contracts
- **Prisma**
  - ORM layer and database mapping

---

## 📦 Installation

```bash
npm install
```

---

## ⚙️ Environment Variables

Create a `.env` file at the root:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/database
```

---

## 🗄 Database Setup

Run Prisma migrations:

```bash
npx prisma migrate dev
```

Generate Prisma client:

```bash
npx prisma generate
```

---

## ▶️ Running the Application

Development:

```bash
npm run start:dev
```

Production:

```bash
npm run build
npm run start:prod
```

---

## 📘 API Documentation

Swagger UI is available at:

```
http://localhost:3000/api
```

---

## 📑 API Features

### User Endpoints

- `POST /users`
- `GET /users`
- `GET /users/:id`
- `PUT /users/:id`
- `DELETE /users/:id`

### Pagination Format

```json
{
  "items": [],
  "page": 1,
  "perPage": 10,
  "totalItems": 100,
  "totalPages": 10
}
```

---

## 🔐 Security

- Passwords are hashed using bcrypt.
- Credentials are stored in a separate table.
- Validation is applied using class-validator.

---

## 🧪 Running Tests

```bash
npm run test
```

Run coverage:

```bash
npm run test:cov
```

---

## 🧹 Linting

```bash
npm run lint
```

---

## 📌 Notes

- The project follows clean separation of concerns.
- Business logic is isolated in services.
- Database access is abstracted via repository layer.
- Fully typed with strict TypeScript configuration.

---

## 👨‍💻 Author

João Pedro Ferreira Furquim Souza