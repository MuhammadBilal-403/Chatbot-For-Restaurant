// using native fetch

async function testChat() {
    try {
        const res = await fetch('http://localhost:3000/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: 'What is on the menu?',
                history: []
            }),
        });

        if (!res.ok) {
            console.error('API Error:', res.status, res.statusText);
            const text = await res.text();
            console.error('Response:', text);
            return;
        }

        const data = await res.json();
        console.log('API Success:', data);
    } catch (err) {
        console.error('Request Failed:', err);
    }
}

testChat();
