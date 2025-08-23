# Beatails Store 🛍️

Beatails Store is a **full-stack e-commerce web application** built with **React**, **Node.js**, and **SQLite**.  
It provides a modern shopping experience with product browsing, cart and favorites management, order history, admin panel, and secure payments using **Stripe**.

---

## 🚀 Features
- 🛒 Browse and filter products
- ❤️ Add to favorites
- 📦 Shopping cart & checkout
- 💳 Secure payments with Stripe
- 🔐 User authentication & JWT authorization
- 📜 Order history for customers
- 🛠️ Admin panel for product and order management
- 🖼️ Product image upload from admin panel
- 📧 Email notifications for orders (Nodemailer)

---

## 🛠️ Tech Stack
**Frontend**
- React (Vite)
- Context API
- Bootstrap

**Backend**
- Node.js
- Express.js

**Database**
- SQLite

**Other**
- Stripe (payments)
- Nodemailer (email confirmations)
- JWT authentication

---

## 📂 Project Structure
Beatails-store/
│
├── client/ # React frontend
├── server/ # Node.js backend
│ ├── routes/ # Express routes
│ ├── database/ # SQLite database
│ ├── .env # Environment variables (ignored in git)
│
├── README.md
├── .gitignore

---

## ⚙️ Environment Variables

Create a `.env` file inside the **server/** folder with the following variables:

```env
PORT=3000
JWT_SECRET=your_jwt_secret_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here
FRONTEND_URL=http://localhost:5173
MAIL_USER=your_email@example.com
MAIL_PASS=your_email_password_or_app_password

🖥️ Installation & Setup
1. Clone the repository

git clone https://github.com/julianaandruk/Beatails-store.git
cd Beatails-store

2. Install dependencies
# Frontend
cd client
npm install

# Backend
cd ../server
npm install

3. Add environment variables
Create a .env file in the server/ directory (see example above).

4. Run the project
- Start backend:
cd server
npm run dev

- Start frontend:
cd client
npm run dev

5. Open in browser
http://localhost:5173
## 📸 Screenshots

### 🏠 Home Page
![Home Page](https://github.com/user-attachments/assets/98a1dd9f-d432-4603-b5de-443b5782bacd)
### 🏠 Home Page
![Home Page](https://github.com/user-attachments/assets/0c1b37af-5bcd-4b6c-92de-6c7ad457db2d)




📌 Future Improvements
Deployment on Render/Netlify
Multi-language support
Order tracking system

👩‍💻 Author
Juliana Andrukonis
Freelance Web Developer | Computer Software Engineering student at Vilniaus Kolegija

🔗 GitHub: julianaandruk
💼 LinkedIn: Juliana Andrukonis

📄 License
This project is licensed under the MIT License - feel free to use and modify.

