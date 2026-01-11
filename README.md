# 🧘 Yoga Wellness RAG Assistant

## Project Overview

The Yoga Wellness RAG Assistant is a web-based conversational application designed to answer yoga-related questions in a safe, grounded, and explainable manner. The system focuses on yoga asanas, breathing practices (pranayama), general practice guidelines, and wellness-oriented benefits such as relaxation, focus, and mental well-being.

## Problem Statement

Many people seek yoga guidance online for goals such as stress management, improved concentration, relaxation, and general well-being. However, most existing solutions either provide generic, unverified advice or rely on large language models that may hallucinate information, offer unsafe recommendations, or provide medical advice without proper safeguards.

The objective of this project is to build a **safe and reliable yoga question-answering system** that:

- Provides answers grounded strictly in verified yoga-related textual sources
- Avoids hallucinations and unsupported claims
- Detects and handles potentially risky health-related queries with caution
- Clearly communicates the source of information used in responses
- Offers a conversational, user-friendly interface

The challenge lies in balancing helpfulness and safety while ensuring that all responses remain transparent, explainable, and aligned with wellness-level guidance rather than medical advice.

## System Architecture

The system follows a modular, service-oriented architecture with a clear separation between the frontend, backend, and data layers.

At a high level:

- The **frontend** provides a chat-based user interface for interaction.
- The **backend** exposes an API that handles query processing, safety checks, retrieval, and response generation.
- The **RAG pipeline** ensures that all responses are grounded in a curated yoga knowledge base.
- **MongoDB** is used to log user interactions for transparency and evaluation.

This architecture ensures scalability, maintainability, and strict control over model behavior while keeping the user experience simple and conversational.

## RAG Pipeline Description

The system follows a Retrieval-Augmented Generation (RAG) pipeline to ensure that all responses are grounded in a curated yoga knowledge base rather than relying on free-form language model generation.

### Data Ingestion

Yoga-related knowledge is collected and curated into structured text files covering asanas, breathing practices, precautions, and practice guidelines. These text files are processed offline using an ingestion script that reads all documents, splits them into smaller, meaningful chunks, and prepares them for embedding. This step ensures that large documents are broken down into semantically coherent units suitable for retrieval.

### Vector Store Creation

Each text chunk generated during ingestion is converted into a numerical embedding using a language model embedding API. These embeddings capture the semantic meaning of the text. The embeddings, along with the original text and metadata such as source file names, are stored locally in a vector store. This vector store serves as the searchable knowledge base for the application.

### Retrieval Strategy

When a user submits a query, the query is converted into an embedding using the same embedding model. Semantic similarity (cosine similarity) is then computed between the query embedding and all stored embeddings in the vector store. The top-k most relevant chunks are selected as contextual information. This retrieval process prioritizes semantic relevance rather than keyword matching, allowing the system to handle varied phrasing of user questions.

### Response Generation

The retrieved text chunks are injected into a carefully designed system prompt and provided as context to the language model. The model is instructed to generate responses strictly based on the retrieved sources while allowing limited wellness-level inference (such as relating relaxation or calmness to stress management). Safety rules embedded in the prompt ensure that no medical advice or unsupported claims are made. The final response is then returned to the user along with references to the source documents used.

## Safety Logic and Risk Handling

The system incorporates a mandatory safety layer to ensure that yoga-related guidance is delivered responsibly and does not cross into medical advice or potentially harmful recommendations.

User queries are analyzed for the presence of sensitive health-related terms such as pregnancy, recent surgery, chronic conditions, injuries, or specific medical diagnoses. This detection is implemented using a keyword-based heuristic that prioritizes simplicity and transparency.

When a query is flagged as potentially unsafe, the system modifies its response behavior in the following ways:

- The response remains general and wellness-oriented rather than prescriptive.
- No medical diagnosis, treatment, or condition-specific instructions are provided.
- A clear safety notice is included, advising the user to consult a qualified healthcare professional or certified yoga therapist before attempting any practices.

Even when safety is triggered, the system may still provide high-level information grounded in the knowledge base, such as gentle practices or general relaxation techniques, as long as they are explicitly supported by the sources.

This safety-first design ensures that the assistant remains helpful without encouraging self-diagnosis or unsafe practice, making it suitable for use in wellness and educational contexts.

## Data Sources and Corpus Design

The knowledge base for this system is built from a curated collection of yoga-related textual resources. The focus is on creating a reliable, transparent, and evaluation-friendly corpus rather than scraping or redistributing raw copyrighted material.

The corpus includes information covering:

- Common yoga poses (asanas)
- Breathing practices (pranayama and kriyas)
- Practice guidelines and precautions
- Contraindications for specific conditions
- Beginner versus advanced classifications where explicitly stated

Source materials are drawn from publicly available and educational resources, including government-published yoga manuals and reputable yoga education references. The content is **summarized and rewritten** into original text files to ensure compliance with copyright and redistribution guidelines. (source referred: https://ncert.nic.in/pdf/publication/otherpublications/tiyhwlups1.pdf)

The corpus is organized into clearly defined categories within the `data/` directory, with each yoga pose or practice stored as an individual text file. Each file follows a consistent structure containing descriptive information, steps, benefits, precautions, and source references. This structured approach improves retrieval quality and makes the data easy to audit and extend.

By keeping the corpus human-readable, version-controlled, and explicitly sourced, the system ensures transparency in how knowledge is represented and retrieved during response generation.

## Data Models (Logging and Storage)

The system uses MongoDB to log user interactions for transparency, auditing, and evaluation purposes. Logging is implemented at the backend level and captures essential metadata about each user query and system response.

Each interaction is stored as a document in a MongoDB collection with the following logical structure:

- **query**: The original user input text.
- **isUnsafe**: A boolean flag indicating whether the query was identified as potentially risky.
- **sources**: A list of source file names used to generate the response.
- **answer**: The final response generated by the system.
- **historyLength**: The number of previous conversation turns included in the request.
- **createdAt**: A timestamp indicating when the interaction was processed.

## Backend Implementation and API Design

The backend is implemented using **Node.js** with the **Express** framework and serves as the core processing layer for the Yoga Wellness RAG Assistant. It is responsible for handling user queries, enforcing safety checks, retrieving relevant knowledge, generating responses, and logging interactions.

### Backend Implementation

The backend is organized in a modular manner to separate concerns clearly:

- The **RAG module** handles ingestion, embedding generation, and semantic retrieval.
- The **safety module** detects potentially risky health-related queries.
- The **prompt module** defines strict system-level instructions governing assistant behavior.
- The **database module** manages MongoDB connections and query logging.
- A centralized configuration file controls model selection, chunk size, and other parameters.

All retrieval and response generation logic resides exclusively in the backend, ensuring that the frontend remains lightweight and does not contain any business logic or model interaction.

### API Design

The backend exposes a single primary API endpoint for interaction:

**POST `/ask`**

This endpoint accepts user queries and returns grounded, safety-aware responses.

**Request Body:**

- `query`: The user’s question as a string.
- `history` (optional): An array of previous conversation turns to support multi-turn interactions.

**Response Body:**

- `answer`: The generated response based on retrieved sources.
- `isUnsafe`: Boolean indicating whether the query triggered safety handling.
- `warning`: A safety message included only when `isUnsafe` is true.
- `sources`: A list of source documents used for grounding the response.

## Frontend Implementation and User Interface

The frontend is implemented using **Streamlit**, providing a simple and interactive web-based chat interface for users to interact with the Yoga Wellness RAG Assistant. The frontend is intentionally kept lightweight and focuses solely on user interaction and presentation, while all business logic and AI processing are handled by the backend.

### Frontend Implementation

The Streamlit application maintains a chat-style interface that supports multi-turn conversations. Conversation history is stored locally within the session state and sent to the backend with each new query to enable contextual responses.

The frontend communicates with the backend through HTTP requests to the `/ask` API endpoint. It sends the user’s query along with relevant conversation history and receives a structured response containing the generated answer, safety indicators, and source references.

### User Interface Design

The user interface is designed to be clean, intuitive, and evaluation-friendly:

- A chat-based layout allows users to interact naturally with the assistant.
- Safety warnings are clearly highlighted when a query is flagged as potentially risky.
- Source references are displayed to provide transparency into how responses are generated.
- The interface encourages yoga- and wellness-related queries without overwhelming the user with configuration options.

## Environment Variables

The application relies on environment variables to manage configuration and sensitive credentials securely. These variables are defined in a `.env` file at the project root and are loaded at runtime by the backend.

The required environment variables are:

- **OPENAI_API_KEY**: API key used for embedding generation and response generation.
- **MONGODB_URI**: Connection string for the MongoDB instance used for logging.
- **PORT**: Port number on which the backend server runs.

Example `.env` file structure:

```env
OPENAI_API_KEY=your_openai_api_key_here
MONGODB_URI=mongodb://localhost:27017
PORT=3001
```

## Use of AI Tools and Prompt Disclosure

ChatGPT was used as an AI-assisted development tool during the design and implementation of this project. The tool supported architectural reasoning, clarification of Retrieval-Augmented Generation concepts, and refinement of safety-aware system prompting.

Representative prompts used during development include:

- “Design a RAG pipeline for a yoga wellness assistant that uses a curated text corpus and avoids hallucinated responses.”
- “Write a system prompt that allows wellness-level inference such as stress relief and concentration improvement while preventing medical advice.”
- “Explain how to implement safety filtering and controlled refusal behavior in a RAG-based wellness application.”

## Setup and Installation

1. Install prerequisites: Node.js, Python, MongoDB, and obtain an OpenAI API key.
2. Create a `.env` file at the project root with required environment variables.
3. Install backend dependencies and start the server:

   ```bash
   cd backend && npm install && node server.js
   ```

   4. Generate the vector store:

```
	node backend/RAG/ingest.js
```

    5. Install frontend dependencies and run the UI

```
pip install -r requirements.txt && streamlit run frontend/app.py

```

## Demo Video

screen-recorded demo showcasing:

- Project structure
- Streamlit chat interface
- Normal wellness queries
- Safety-triggered responses

Loom link: https://www.loom.com/share/4f6dd61f5e0c49ffa221182bd7c5ebae

## Future Improvements

Several enhancements can be considered to further improve the system’s accuracy, safety, and scalability. A re-ranking stage can be introduced after initial retrieval to improve precision by re-ordering retrieved chunks using a cross-encoder or LLM-based relevance scoring. This would help ensure that the most contextually relevant sources are prioritized during response generation.

Context optimization techniques such as conversation history summarization or a sliding window approach can be applied to manage longer multi-turn interactions more effectively. This would allow the system to retain important conversational context while staying within model token limits.

Additional improvements may include migrating the vector store to a dedicated vector database, introducing multilingual support, expanding the yoga corpus with expert-reviewed content, and adding structured feedback collection to refine retrieval and safety heuristics over time.

## Conclusion

The Yoga Wellness RAG Assistant demonstrates a practical application of retrieval-augmented generation for a safety-sensitive wellness domain. By grounding responses in a curated knowledge base, enforcing strict safety rules, and maintaining transparency through source attribution, the system balances helpfulness with responsible AI behavior.

The modular design of the backend, combined with a lightweight frontend, makes the application easy to evaluate, extend, and deploy. This project highlights how thoughtful system design and prompt engineering can significantly reduce hallucinations and improve user trust in AI-assisted wellness applications.
