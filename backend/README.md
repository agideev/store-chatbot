# AI Chat API

A REST API for interacting with an AI conversational assistant, built with **Node.js, Express, and Groq SDK**.

## Features

- AI-powered conversational responses.
- Conversation history support.
- Accepts both `prompt` and `message` parameters.
- JSON request and response format.
- CORS enabled.
- Environment-based API key configuration.
- Internal streaming response processing.

## Technologies

- Node.js
- Express.js
- Groq SDK
- JavaScript (ES Modules)

## Installation

Clone the repository:

```bash
git clone https://github.com/agideev/simple-chatbot-node.git
cd simple-chatbot-node/backend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key
PORT=3000
```

Start the server:

```bash
node server.js
```

The API will be available at:

```text
http://localhost:3000
```

## API Reference

### POST `/chat`

Sends a message to the AI assistant and returns its response.

**Request URL:**

```http
POST /chat
```

**Content-Type:**

```http
application/json
```

### Request Body

| Parameter | Type | Required | Description |
|---|---|---|---|
| `prompt` | String | No* | User message. |
| `message` | String | No* | Alternative to `prompt`. |
| `history` | Array | No | Previous conversation messages. |

*Either `prompt` or `message` must be provided.

### Example Request

```json
{
  "prompt": "What is programming?",
  "history": [
    {
      "role": "user",
      "content": "Hello!"
    },
    {
      "role": "assistant",
      "content": "Hello! How can I help you?"
    }
  ]
}
```

The `history` array supports two roles:

- `user` — User messages.
- `assistant` — AI responses.

### Successful Response

**Status:** `200 OK`

```json
{
  "answer": "Programming is the process of creating instructions that computers execute to perform specific tasks."
}
```

### Error Responses

**400 Bad Request**

Returned when the message is missing or invalid.

```json
{
  "error": "The prompt is empty."
}
```

**500 Internal Server Error**

Returned when an internal error or Groq API failure occurs.

```json
{
  "error": "Erro interno"
}
```

## JavaScript Example

```javascript
async function sendMessage(prompt, history = []) {
  const response = await fetch("http://localhost:3000/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      prompt,
      history
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error);
  }

  return data.answer;
}
```

## AI Configuration

The assistant uses the following configuration:

| Setting | Value |
|---|---|
| Model | `openai/gpt-oss-120b` |
| Temperature | `1` |
| Reasoning Effort | `medium` |
| Maximum Completion Tokens | `2048` |
| Response Language | Brazilian Portuguese |
| Response Length | Approximately 300 characters |

## Important Notes

- The Groq API key must remain private and should never be exposed in frontend code.
- CORS currently allows requests from all origins.
- Conversation history is received directly from the frontend without sanitization.
- Responses are internally processed using streaming but returned as a complete JSON response.

## License

This project is licensed under the MIT License.

---

**Developed by Agi Dev** 🇲🇿
