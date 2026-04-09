# Smart Email Assistant

AI-powered email reply generator with:

- Spring Boot backend (Gemini API)
- React frontend
- Outlook Web browser extension

## 1) Backend (Spring Boot)

### Prereqs
- Java 17+
- Maven
- OpenAI API key

### Setup

```bash
cd D:\TimePass\Smart_Email_Assistant\backend
setx OPENAI_API_KEY "YOUR_OPENAI_KEY"
```

Restart your terminal after setting the env var.

### Run

```bash
mvn spring-boot:run
```

The API runs at `http://localhost:8080`.

### API

`POST /api/email/generate`

```json
{
  "emailContent": "string",
  "tone": "professional | casual | friendly"
}
```

Response:

```json
{
  "reply": "Generated reply text"
}
```

## 2) Frontend (React)

### Prereqs
- Node.js 18+

### Setup

```bash
cd D:\TimePass\Smart_Email_Assistant\frontend
npm install
```

Create `.env` (optional):

```
VITE_API_BASE_URL=http://localhost:8080
```

### Run

```bash
npm run dev
```

Open the printed local URL (usually `http://localhost:5173`).

## 3) Browser Extension (Outlook Web + Gmail)

### Load the extension

1. Open Chrome ? `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select `D:\TimePass\Smart_Email_Assistant\extension`

### Notes

- The extension calls the backend at `http://localhost:8080`.
- If your backend runs elsewhere, update `API_BASE_URL` in `extension\content.js`.
- Clicking **AI Reply** opens a small tone picker (Professional, Casual, Friendly).
- The extension supports Outlook Web and Gmail. If UI changes, update selectors in `extension\content.js`.
- Outlook's DOM changes often; if the button doesn't appear, update selectors in `content.js`.

## 4) Project Structure

```
backend/     Spring Boot API
frontend/    React UI
extension/   Chrome extension for Outlook Web
```

## 5) Troubleshooting

- **Empty reply**: check backend logs and verify your OpenAI API key.
- **CORS errors**: backend allows all origins for `/api/**`. If you need stricter rules, update `CorsConfig`.
- **Button missing**: Outlook UI changes. Adjust `findComposeBox` and `findToolbar` in `content.js`.
