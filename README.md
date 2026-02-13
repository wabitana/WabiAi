WabiAI

WabiAI is a web-based AI assistant platform with:

User authentication

Admin dashboard

PDF knowledge ingestion

Vector search using Pinecone

AI-powered chat responses

Contact form with email delivery

Features

User Side:

Secure login and registration

AI chat interface

Conversation history

Admin Side:

Secure admin login

Upload PDF knowledge

Text knowledge input

Manage knowledge base

AI System

PDF parsing

Text chunking

Embedding generation

Vector storage in Pinecone

Semantic retrieval

Tech Stack:

Backend

Node.js

Express.js

SQLite (for users & conversations)

Pinecone (vector database)

OpenAI API (embeddings + chat)

Frontend:

HTML

TailwindCSS

Vanilla JavaScript

Project Structure
WABIAI/
│
├── config/
│   └── .env
│
├── public/
│   ├── index.html
│   ├── auth.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── adminlogin.html
│   └── js/
│
├── server/
│   ├── ai/
│   │   ├── embeddings.js
│   │   ├── ingest.js
│   │   └── retrieve.js
│   │
│   ├── middleware/
│   │   ├── adminAuth.js
│   │   ├── authMiddleware.js
│   │   └── upload.js
│   │
│   ├── routes/
│   │   ├── admin.js
│   │   ├── adminAuth.js
│   │   ├── auth.js
│   │   ├── chat.js
│   │   └── conversations.js
│   │
│   ├── uploads/
│   ├── db.js
│   └── server.js
│
├── package.json
└── README.md

Installation:
1. Clone the repository
git clone https://github.com/yourusername/wabiai.git
cd wabiai

2. Install dependencies
npm install

3. Create environment file

Create:

config/.env


Example:

PORT=3000

# OpenAI
OPENAI_API_KEY=your_openai_key

# Pinecone
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=website-knowledge

# Email (contact form)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_RECEIVER=wabitena@gmail.com

# Admin
ADMIN_USER=admin
ADMIN_PASS=admin123

Running the Project

Start the server:

node server/server.js


Server will run at:

http://localhost:3000

Main Routes
Public
/                → Landing page
/auth.html       → User login/register
/dashboard.html  → User dashboard

Admin
/adminlogin      → Admin login
/admin.html      → Admin dashboard (protected)
/adminlogout     → Admin logout

Knowledge Ingestion

Admin can:

Upload PDF

System extracts text

Splits into chunks

Generates embeddings

Stores vectors in Pinecone

Pinecone Integration (New Upgrade)

The system now uses Pinecone instead of local JSON vectors.

Flow:
PDF → Text → Chunks → Embeddings → Pinecone Index

Pinecone Index Settings

Type: Dense

Region: us-east-1 (or your chosen region)

Metric: cosine

Dimension: must match embedding model

Contact Form

Contact messages are sent via Nodemailer to:

wabitena@gmail.com

Admin Credentials

Set in .env:

ADMIN_USER=admin
ADMIN_PASS=1234

Security Features

Admin route protection

Session-based authentication

Protected knowledge upload

Protected admin dashboard

Future Improvements

Role-based access control

Multi-admin system

Knowledge management UI

Analytics dashboard

Deployment to cloud

Current Status

Running locally

Knowledge stored in Pinecone

Project operated from ASTU

Author

WabiAI Project
Contact: wabitena@gmail.com

Currently operating as a research/development project at ASTU.
