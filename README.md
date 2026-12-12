# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Ask questions about task attachments

Task attachments support PDF, DOCX, TXT, and Markdown documents (up to 15 MB).
When a document is uploaded, PulseWorks extracts and chunks its text, generates
embeddings through OpenRouter, stores the chunks and vectors in MongoDB, and
retrieves relevant excerpts when answering a task-specific question. Images
remain supported but are not searchable.

Configure these values in `backend/.env`:

```env
OPENROUTER_API_KEY=your-openrouter-api-key
OPENROUTER_MODEL=your-chat-model
OPENROUTER_EMBEDDING_MODEL=openai/text-embedding-3-small
MONGO_VECTOR_INDEX=document_embedding_index
```

`MONGO_VECTOR_INDEX` is optional. When set, MongoDB Atlas Vector Search is used
and the Atlas Search index named by that value must exist on the
`documentchunks` collection. Configure a cosine vector field at `embedding`
with 1536 dimensions for the default embedding model, plus filter fields for
`userId`, `taskId`, and `documentId`. If the setting is omitted, the app ranks
the current task's stored vectors with cosine similarity in MongoDB-backed
application code, so local MongoDB development does not require Atlas Search.
