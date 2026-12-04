# AI Chatbot

An AI-powered chatbot built with HTML, CSS, JavaScript, Node.js, Express, and Groq API.

## Screenshots

<p align="center">
  <img src="frontend/screenshots/screen-1.png" width="100%" alt="Chatbot interface" />
  <br>
  <em>Chatbot — Initial interface</em>
</p>

<p align="center">
  <img src="frontend/screenshots/screen-2.png" width="100%" alt="Chatbot conversation" />
  <br>
  <em>Chatbot — Conversation interface</em>
</p>

## Getting Started


Clone the repository:

```bash
git clone https://github.com/agideev/simple-chatbot-node.git
```

### 1. Backend Setup

Navigate to the backend directory:

```bash
cd simple-chatbot-node/backend
npm install
```

Create a `.env` file:

```env
GROQ_API_KEY=your_groq_api_key
PORT=3000
```

Start the server:

```bash
node server.js
```

### 2. Frontend

After starting the backend server, open:

```text
frontend/index.html
```

The frontend communicates with the backend API to send messages and receive AI responses.

## Technologies

- HTML5
- CSS3
- JavaScript
- Node.js
- Express.js
- Groq API
- Lucide Icons

## Project Structure

```text
simple-chatbot-node/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── index.html
    └── assets/
        ├── css/
        │   └── style.css
        └── js/
            └── script.js
```

## Contributing

Contributions are welcome! Feel free to explore the code, suggest improvements, report issues, or submit pull requests to help improve this project.

If you have ideas or want to collaborate, you're welcome to contribute.

---

**Developed by Agi Dev** 🇲🇿
