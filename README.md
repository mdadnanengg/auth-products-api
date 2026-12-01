# auth-products-api

A REST API with sign-up, login and admin-only product management, built with Express and MongoDB.

A learning project started in 2023 and refreshed in 2026.

## Stack

- Node.js and Express 5
- MongoDB with Mongoose 9
- JSON Web Tokens (`jsonwebtoken`) for login
- `bcrypt` for password hashing

## Run it locally

You need Node.js 20.19 or newer and MongoDB running on your machine. MongoDB Community Server is free. If you use Docker instead, `docker run -d -p 27017:27017 mongo` starts one.

```bash
git clone https://github.com/mdadnanengg/auth-products-api.git
cd auth-products-api
npm install
cp .env.example .env
npm run dev
```

On Windows Command Prompt use `copy .env.example .env`.

Values in `.env`:

| Name | What it is | Example |
|---|---|---|
| `PORT` | Port the server listens on | `8000` |
| `MongoDB_URL` | Address of your MongoDB database | `mongodb://127.0.0.1:27017/ecommerceDB` |
| `JWT_SECRET` | Any long random text, used to sign login tokens. The server will not start without it. | |

The API is then at `http://localhost:8000/api`. Check it with:

```bash
curl http://localhost:8000/api/health
```

### Try it

Register a user. The reply contains a `token`.

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","mobileNumber":"9876543210","password":"password123","confirmPassword":"password123"}'
```

New users get the `user` role. Product changes need an admin, so promote the account:

```bash
npm run make-admin -- john@example.com
```

Create a product with the token:

```bash
curl -X POST http://localhost:8000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"Laptop","description":"14 inch laptop","price":999,"category":"Electronics","stock":5}'
```

List products:

```bash
curl "http://localhost:8000/api/products?search=laptop&sortBy=price&sortOrder=asc"
```

## What it does

All routes start with `/api`.

| Method | Route | Who | What it does |
|---|---|---|---|
| POST | `/auth/register` | anyone | Creates a user and returns a token. Body: `username`, `email`, `mobileNumber`, `password`, `confirmPassword`. |
| POST | `/auth/login` | anyone | Returns a token. Body: `username` (or the email) and `password`. |
| GET | `/auth/profile` | logged in | Returns the current user. |
| GET | `/products` | anyone | Lists products, 10 per page. |
| GET | `/products/categories` | anyone | Lists the category names in use. |
| GET | `/products/:id` | anyone | Returns one product. |
| POST | `/products` | admin | Creates a product. Body: `name`, `description`, `price`, `category`, and optionally `brand`, `stock`, `images`. |
| PUT | `/products/:id` | admin | Changes a product. Send only the fields to change. `isActive: false` hides it from the public routes. |
| DELETE | `/products/:id` | admin | Deletes a product. |
| GET | `/health` | anyone | Confirms the server is running. |

Logged-in routes need the header `Authorization: Bearer <token>`. A token lasts 7 days.

Query options for `GET /products`:

| Option | Meaning |
|---|---|
| `page`, `limit` | Page number and page size (limit is at most 100) |
| `search` | Words to look for in the name, description and category |
| `category` | Exact category name, as returned by `/products/categories` |
| `minPrice`, `maxPrice` | Price range |
| `inStock` | `true` or `false` |
| `sortBy`, `sortOrder` | `createdAt`, `price`, `name` or `rating`, with `asc` or `desc` |
| `includeHidden` | `true` also returns hidden products. Needs an admin token. |

`includeHidden=true` works the same way on `GET /products/:id`, so an admin can open a hidden product.

## What I learned

- Hashing the password in a Mongoose `pre('save')` hook, so the plain password is never stored.
- Protecting routes with two small middleware functions: one checks the token, the next checks the role.
- Environment variables must be loaded before any file reads them. With ES modules, imports run first, so `dotenv` has to be the first import.
- Checking the type of request values, not only that they are present, because JSON can carry objects where text is expected.
