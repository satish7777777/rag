import 'dotenv/config'
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAI } from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

async function chat() {
    const userQuery = 'Can you tell me about Inserting Documents in nodejs';

    const embeddings = new OpenAIEmbeddings({
        model: "text-embedding-3-large",
    })

    const vectorStore = await QdrantVectorStore.fromExistingCollection(embeddings,{
        url: "http://localhost:6333",
        collectionName: 'nodepdf-collection',
    })

    const vectorSearcher = vectorStore.asRetriever({
        k: 3,
    })
    const releventChunk = await vectorSearcher.invoke(userQuery);

    const SYSTEM_PROMPT = `You are a AI assistant who helps in resolving user's queries, based on the context avilable to you from a pdf context and page number. Only answer based on avilable context from the files only.
                        Context: ${JSON.stringify(releventChunk)}`;

        const response = await client.chat.completions.create({
            model: "gpt-4.1",
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userQuery }
            ]
        })

        console.log(`> ${response.choices[0].message.content}`)
}

chat();