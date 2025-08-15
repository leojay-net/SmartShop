// Quick test to verify chat history parsing
const sampleHistoryData = [
    {
        "id": "96c3bddb-cb00-4ff6-9886-d2a838fbff1c",
        "history": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": "hello"
                    }
                ]
            },
            {
                "role": "model",
                "parts": [
                    {
                        "text": "Hi! I'm ChatShop. What product are you searching for?"
                    }
                ]
            }
        ],
        "session_key": "yS4hPmlQxl8JPzOsb0dMa0ECzDf2BwXARa1cN8gX",
        "email": "mathjoseph03@gmail.com",
        "input": ""
    },
    {
        "id": "44e7455e-3724-411e-b24b-fc0fb552228d",
        "history": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": "hi"
                    }
                ]
            },
            {
                "role": "model",
                "parts": [
                    {
                        "text": "Hi is an informal, casual greeting used to say hello to someone"
                    }
                ]
            }
        ],
        "session_key": "5i0I0hHd5U4td7k5TNsmXL4XRqBiCFmphMjQVir0",
        "email": "mathjoseph03@gmail.com",
        "input": ""
    }
];

// Simulate the parsing logic
const sessions = sampleHistoryData.map((sessionData) => {
    const messages = (sessionData.history || []).map((msgData, index) => {
        // Handle Google AI format with role and parts
        let content = '';
        let isUser = false;

        if (msgData.role && msgData.parts) {
            // Google AI format: { role: 'user'|'model', parts: [{ text: '...' }] }
            isUser = msgData.role === 'user';
            content = msgData.parts?.[0]?.text || '';
        } else {
            // Fallback to other formats
            content = msgData.content || msgData.message || '';
            isUser = msgData.isUser || msgData.is_user || msgData.role === 'user';
        }

        return {
            id: `${sessionData.session_key}-${index}`,
            content,
            isUser,
            timestamp: new Date(msgData.timestamp || sessionData.created_at || Date.now()),
            sessionId: sessionData.session_key,
            products: msgData.products,
            messageType: msgData.messageType || (msgData.products ? 'product-recommendations' : 'text')
        };
    });

    // Get the first user message as the title
    const firstUserMessage = messages.find(m => m.isUser);
    const title = firstUserMessage
        ? (firstUserMessage.content.length > 30
            ? firstUserMessage.content.slice(0, 30) + '...'
            : firstUserMessage.content)
        : 'Chat Session';

    return {
        id: sessionData.session_key,
        title,
        messages,
        createdAt: new Date(sessionData.created_at || Date.now()),
        updatedAt: new Date(sessionData.updated_at || Date.now()),
    };
});

console.log('Parsed sessions:');
sessions.forEach(session => {
    console.log(`Session: ${session.title} (ID: ${session.id})`);
    session.messages.forEach(msg => {
        console.log(`  ${msg.isUser ? 'User' : 'AI'}: ${msg.content}`);
    });
    console.log('---');
});
