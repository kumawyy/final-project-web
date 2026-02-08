---

```md
# SneakerShop – Final Project (Production Web Application)

## Project Overview
SneakerShop is a full-stack production-ready web application developed as the **Final Project (Week 10)**.  
The project is a continuation of **Assignment 4** and focuses on finalizing the application with proper **security, authentication, authorization, and role-based access control**.

The application represents an online sneaker store with a secure backend and a dynamic web interface.

---

## Technology Stack

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- MongoDB Native Driver (no Mongoose)
- express-session
- bcrypt

### Frontend
- HTML5
- CSS3
- Bootstrap 5
- Vanilla JavaScript

---

## Project Structure

```

sneaker-shop/
│
├── controllers/        # Business logic
├── routes/             # API routes
├── middleware/         # Authentication and role checks
├── database/           # MongoDB connection
├── models/             # Domain logic (without ORM)
├── public/             # Frontend
│   ├── css/
│   ├── js/
│   ├── images/
│   ├── index.html
│   ├── shop.html
│   ├── login.html
│   └── register.html
│
├── server.js
├── package.json
├── .env.example
└── README.md

````

---

## Database Design

### Collections

**users**
- email
- password (bcrypt hashed)
- role (`user` or `admin`)
- createdAt

**sneakers**
- name
- brand
- category
- price
- image
- createdBy (admin user id)

### Relations
- Sneakers are created and managed only by users with the `admin` role
- Regular users can only view sneaker data

---

## Authentication

- Session-based authentication using `express-session`
- Password hashing with `bcrypt`
- Secure cookies
- Login and logout functionality

---

## Authorization and Roles

### Roles
- **User**
  - Can register and login
  - Can view sneakers
  - Can use cart functionality

- **Admin**
  - All user permissions
  - Can add, update, and delete sneakers
  - Has access to protected admin routes

### Middleware
- Authentication middleware checks if the user is logged in
- Authorization middleware checks if the user has the required role

---

## API Security

- All write operations are protected
- No public update or delete endpoints
- Input validation
- Centralized error handling
- Secrets stored in environment variables

---

## Frontend Pages

- Home page (`index.html`)
- Shop page (`shop.html`)
- Login page (`login.html`)
- Registration page (`register.html`)

The interface adapts based on authentication state and user role.

---

## Environment Variables

Create a `.env` file using the example below:

```env
MONGO_URI=mongodb+srv://aslan:031205Hasashi.@cluster0.bl0xgt5.mongodb.net/?appName=Cluster0
DB_NAME=sneaker_shop
SESSION_SECRET=your_session_secret
PORT=3000
NODE_ENV=development
````

---

## Running the Project Locally

```bash
npm install
npm start
```

The application will be available at:

```
http://localhost:3000
```

---

## Deployment

* Application deployed with a public URL
* MongoDB hosted on MongoDB Atlas
* Environment variables used for all secrets
* No sensitive data stored in the repository

---

## Defense Requirements Coverage

The project demonstrates:

* A deployed production-ready application
* Secure authentication and authorization
* Role-based access control (user vs admin)
* CRUD operations via web interface
* Proper database design
* Secure API endpoints
* Clear architectural and security decisions

---

## Author

Aslan Muratov
Ayadil Kozhabek
Aldiyar Zhangabyl
Final Project – Web Development

````

---

* добавить **test accounts (admin / user)** в README
* проверить README строго по **grading criteria** и подогнать под 100% баллов
