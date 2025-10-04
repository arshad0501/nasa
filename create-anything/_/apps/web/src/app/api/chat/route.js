import sql from "@/app/api/utils/sql";

// Create embeddings for search (simplified - in production you'd use OpenAI embeddings)
async function createEmbedding(text) {
  // For demonstration, we'll use a simple text-based search
  // In production, you'd call OpenAI's embedding API here
  return null;
}

// Search publications using semantic similarity
async function searchPublications(query, mode = 'scientist', limit = 5) {
  try {
    // For now, we'll use text-based search until we implement proper embeddings
    const publications = await sql`
      SELECT p.id, p.title, p.authors, p.publication_year, p.abstract, 
             p.results, p.conclusion, p.nasa_publication_id, p.research_area, p.keywords
      FROM publications p
      WHERE 
        LOWER(p.title) LIKE LOWER(${'%' + query + '%'}) OR
        LOWER(p.abstract) LIKE LOWER(${'%' + query + '%'}) OR
        LOWER(p.results) LIKE LOWER(${'%' + query + '%'}) OR
        LOWER(p.conclusion) LIKE LOWER(${'%' + query + '%'}) OR
        array_to_string(p.keywords, ' ') ILIKE ${'%' + query + '%'}
      ORDER BY 
        CASE 
          WHEN LOWER(p.title) LIKE LOWER(${'%' + query + '%'}) THEN 1
          WHEN LOWER(p.abstract) LIKE LOWER(${'%' + query + '%'}) THEN 2
          ELSE 3
        END,
        p.publication_year DESC
      LIMIT ${limit}
    `;

    return publications;
  } catch (error) {
    console.error('Error searching publications:', error);
    return [];
  }
}

// Generate AI response based on user query and relevant publications
async function generateResponse(query, publications, mode, sessionId) {
  try {
    // Prepare context from publications
    const context = publications.map(pub => 
      `Publication: ${pub.title} (${pub.publication_year})
Authors: ${pub.authors}
Abstract: ${pub.abstract}
Results: ${pub.results}
Conclusion: ${pub.conclusion}
NASA ID: ${pub.nasa_publication_id}`
    ).join('\n\n---\n\n');

    // Create mode-specific system prompt
    let systemPrompt = '';
    switch (mode) {
      case 'scientist':
        systemPrompt = `You are a NASA bioscience research assistant providing detailed, technical responses to scientists. Use precise scientific terminology and cite specific studies. Include methodology details and statistical findings when available.`;
        break;
      case 'manager':
        systemPrompt = `You are a NASA research assistant providing concise, actionable summaries for managers and decision-makers. Focus on key findings, implications, and recommendations. Keep responses brief but comprehensive.`;
        break;
      case 'student':
        systemPrompt = `You are a NASA research assistant explaining complex bioscience concepts to students. Use simple language, provide context, and explain technical terms. Make the information accessible and educational.`;
        break;
      default:
        systemPrompt = `You are a NASA bioscience research assistant providing helpful, accurate information based on published research.`;
    }

    const messages = [
      {
        role: 'system',
        content: `${systemPrompt}

You have access to NASA bioscience publications. Always cite your sources using the format "According to NASA publication [NASA_ID]" or "NASA study [NASA_ID] found that...". 

If the query relates to an under-researched area with few publications, mention this as a knowledge gap.

Available publications:
${context}

Provide accurate, evidence-based responses. If asked about visualizations or charts, suggest what type of chart would be useful and offer to generate it.`
      },
      {
        role: 'user',
        content: query
      }
    ];

    // Call ChatGPT API
    const response = await fetch('/integrations/chat-gpt/conversationgpt4', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages,
        stream: false
      })
    });

    if (!response.ok) {
      throw new Error('Failed to generate AI response');
    }

    const data = await response.json();
    const aiResponse = data.choices[0]?.message?.content || 'I apologize, but I was unable to generate a response.';

    // Store the conversation
    await sql`
      INSERT INTO chat_messages (session_id, role, content, sources)
      VALUES (${sessionId}, 'user', ${query}, NULL)
    `;

    await sql`
      INSERT INTO chat_messages (session_id, role, content, sources)
      VALUES (${sessionId}, 'assistant', ${aiResponse}, ${JSON.stringify(publications.map(p => ({ id: p.id, nasa_id: p.nasa_publication_id, title: p.title })))})
    `;

    return {
      response: aiResponse,
      sources: publications,
      suggestions: generateSuggestions(query, publications)
    };

  } catch (error) {
    console.error('Error generating response:', error);
    return {
      response: 'I apologize, but I encountered an error while processing your request. Please try again.',
      sources: [],
      suggestions: []
    };
  }
}

// Generate follow-up suggestions
function generateSuggestions(query, publications) {
  const suggestions = [];
  
  if (publications.length === 0) {
    suggestions.push('Try rephrasing your question or using different keywords');
    suggestions.push('Ask about a broader research area');
  } else {
    suggestions.push('Show me related studies');
    suggestions.push('Compare findings across different years');
    suggestions.push('Generate a visualization of the results');
  }
  
  return suggestions;
}

// Main chat endpoint
export async function POST(request) {
  try {
    const body = await request.json();
    const { message, sessionId, mode = 'scientist' } = body;

    if (!message || !sessionId) {
      return Response.json({ error: 'Message and session ID are required' }, { status: 400 });
    }

    // Ensure session exists
    const existingSession = await sql`
      SELECT session_id FROM chat_sessions WHERE session_id = ${sessionId}
    `;

    if (existingSession.length === 0) {
      await sql`
        INSERT INTO chat_sessions (session_id, user_mode)
        VALUES (${sessionId}, ${mode})
      `;
    } else {
      await sql`
        UPDATE chat_sessions 
        SET user_mode = ${mode}, updated_at = CURRENT_TIMESTAMP
        WHERE session_id = ${sessionId}
      `;
    }

    // Search for relevant publications
    const relevantPublications = await searchPublications(message, mode);

    // Generate AI response
    const result = await generateResponse(message, relevantPublications, mode, sessionId);

    return Response.json({
      response: result.response,
      sources: result.sources,
      suggestions: result.suggestions,
      mode,
      sessionId
    });

  } catch (error) {
    console.error('Error in chat endpoint:', error);
    return Response.json({ error: 'Failed to process chat message' }, { status: 500 });
  }
}