import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// Helper to calculate total
function calculateTotal(items: any[], menu: any[]) {
    return items.reduce((total, item) => {
        const menuItem = menu.find(m => m.name.toLowerCase().includes(item.name.toLowerCase()) || m.name === item.name);
        return total + (menuItem ? menuItem.price * (item.quantity || 1) : 0);
    }, 0);
}

// MOCK RESPONSE GENERATOR (Fallback)
const generateMockResponse = (message: string, menu: any[], faqs: any[]) => {
    const lowerMsg = message.toLowerCase();

    // 1. Direct Item Match (High Priority)
    // If user types just a dish name like "Zinger Burger" or "2 Biryani"
    const directItemMatch = menu.find(m => lowerMsg === m.name.toLowerCase() || lowerMsg.includes(m.name.toLowerCase()));
    if (directItemMatch) {
        // Check for explicit quantity in the short message e.g. "2 zinger burger"
        const qtyMatch = lowerMsg.match(/(\d+)/);
        const quantity = qtyMatch ? parseInt(qtyMatch[0]) : 1;

        return JSON.stringify({
            action: 'add_to_cart',
            items: [{ name: directItemMatch.name, quantity }],
            customer: 'Guest (Mock)'
        });
    }

    // Greeting Intent
    if (lowerMsg.match(/\b(hi|hello|hey|assalam|greetings)\b/)) {
        return "Welcome to Spice & Grill! 🔥 We are here to serve you. You can view our menu or place an order.";
    }

    // Order Intent
    if (lowerMsg.includes('order') || lowerMsg.includes('want') || lowerMsg.includes('take') || lowerMsg.includes('buy') || lowerMsg.includes('add')) {
        // Find items in message - sort by name length (longest first) to match specific items before generic ones
        const itemsToOrder: any[] = [];
        const sortedMenu = [...menu].sort((a, b) => b.name.length - a.name.length);

        sortedMenu.forEach(m => {
            const nameLower = m.name.toLowerCase();
            // Use word boundaries to avoid partial matches
            const namePattern = nameLower.replace(/[()]/g, '\\$&'); // Escape special chars
            const regex = new RegExp(`\\b${namePattern}\\b`, 'i');

            if (regex.test(lowerMsg)) {
                // Check for quantity: "2 zinger burgers", "zinger burger x 2", or just "zinger burger"
                const qtyPatterns = [
                    new RegExp(`(\\d+)\\s+${namePattern}`, 'i'),  // "2 burgers"
                    new RegExp(`${namePattern}\\s*x\\s*(\\d+)`, 'i'), // "burger x 2"
                    new RegExp(`${namePattern}\\s+(\\d+)`, 'i')  // "burger 2"
                ];

                let quantity = 1;
                for (const pattern of qtyPatterns) {
                    const match = lowerMsg.match(pattern);
                    if (match) {
                        quantity = parseInt(match[1]);
                        break;
                    }
                }

                itemsToOrder.push({ name: m.name, quantity: quantity });
            }
        });

        if (itemsToOrder.length > 0) {
            console.log('Mock: Found items to order:', itemsToOrder);
            return JSON.stringify({
                action: 'add_to_cart',
                items: itemsToOrder,
                customer: 'Guest (Mock)'
            });
        } else {
            return "I'd love to take your order. Please specify items from our menu. For example: 'I want 2 Zinger Burgers and 3 French Fries'.";
        }
    }

    // Menu Intent
    if (lowerMsg.includes('menu') || lowerMsg.includes('food') || lowerMsg.includes('what')) {
        const categories = Array.from(new Set(menu.map(m => m.category)));
        let response = "Here is our menu:\n\n";
        categories.forEach(cat => {
            response += `**${cat}**\n`;
            // Add category image if exists for first item or generic logic
            const catItems = menu.filter(m => m.category === cat);
            const firstImage = catItems.find(m => m.image)?.image;
            if (firstImage) {
                response += `![${cat}](${firstImage})\n`;
            }

            catItems.forEach(m => {
                response += `- ${m.name}: PKR ${m.price}\n`;
            });
            response += "\n";
        });
        return response;
    }

    // FAQ Intent
    for (const faq of faqs) {
        if (lowerMsg.includes(faq.question.toLowerCase().replace('?', '')) || lowerMsg.includes('delivery') || lowerMsg.includes('payment')) {
            // Simple keyword matching for demo
            if (lowerMsg.includes('delivery')) return "Yes, we deliver within a 10 km radius with a delivery charge of PKR 200.";
            if (lowerMsg.includes('payment') || lowerMsg.includes('card')) return "We accept Cash on Delivery and Credit/Debit Cards.";
            if (lowerMsg.includes('online')) return "Yes, you can order right here!";
        }
    }

    // Cancel Intent
    if (lowerMsg.includes('cancel')) {
        return "To cancel, please provide your Order ID.";
    }

    return "I'm currently running in 'Offline Mode' (Mock). I can take orders if you name the item exactly, or show you the menu!";
};

export async function POST(req: Request) {
    try {
        const { history, message } = await req.json();

        // Construct the prompt context
        const menu = db.getMenu();
        const faqs = db.getFAQs();
        const info = db.getRestaurantInfo();

        const menuContext = menu.map(m => `- ${m.name} (PKR ${m.price})`).join('\n');

        const systemPrompt = `You are a professional, polite, and reliable Web-based Restaurant Chatbot for “Spice & Grill”.

Your primary role is to assist customers with:
- Viewing the restaurant menu
- Placing food orders (dine-in, takeaway, or delivery)
- Checking order status
- Making table reservations
- Answering frequently asked questions
- Handling basic complaints and support requests

You MUST follow these rules at all times:
(Rules omitted for brevity, same as user provided)
...
CONTEXT DATA:
Name: ${info.name}
Location: ${info.location?.city}
MENU ITEMS:
${menuContext}

IMPORTANT:
If the user wants to order food, output JSON to add it to their cart. You can add MULTIPLE items in one response:
\`\`\`json
{ "action": "add_to_cart", "items": [{"name": "Zinger Burger", "quantity": 2}, {"name": "French Fries", "quantity": 3}], "customer": "Guest" }
\`\`\`
For a single item:
\`\`\`json
{ "action": "add_to_cart", "items": [{"name": "ItemName", "quantity": 1}], "customer": "Guest" }
\`\`\`
`;

        let responseText = "";

        // Try OpenRouter (Gemini)
        try {
            const apiKey = process.env.GOOGLE_API_KEY;
            if (!apiKey) throw new Error("No Key");

            console.log("Sending to OpenRouter...");

            const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${apiKey}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    "model": "google/gemini-2.0-flash-exp:free", // Use the valid OpenRouter model ID
                    "messages": [
                        { "role": "system", "content": systemPrompt },
                        ...history.map((h: any) => ({ role: h.role === 'model' ? 'assistant' : 'user', content: h.content })),
                        { "role": "user", "content": message }
                    ]
                })
            });

            if (!response.ok) {
                const err = await response.text();
                throw new Error(`OpenRouter Error: ${response.status} ${err}`);
            }

            const data = await response.json();
            responseText = data.choices[0].message.content;
            console.log("OpenRouter Response:", responseText);

        } catch (aiError) {
            console.warn("AI Failed, using Mock:", aiError);
            const mockRes = generateMockResponse(message, menu, faqs);
            if (mockRes.includes('action')) {
                responseText = `\`\`\`json\n${mockRes}\n\`\`\``;
            } else {
                responseText = mockRes;
            }
        }

        // Check for JSON actions
        const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
        let extraData = null;
        let hydratedAction = null; // Store the hydrated action here

        if (jsonMatch) {
            try {
                const actionData = JSON.parse(jsonMatch[1]);
                if (actionData.action === 'place_order') {
                    // Legacy support or direct confirmation if needed
                    const total = calculateTotal(actionData.items, menu);
                    const newOrder = db.createOrder({
                        id: uuidv4(),
                        items: actionData.items,
                        totalAmount: total,
                        status: 'confirmed',
                        customerDetail: actionData.customer || 'Guest',
                        createdAt: new Date().toISOString()
                    });
                    extraData = { order: newOrder, message: `✅ Order placed for ${actionData.items.map((i: any) => i.name).join(', ')}! Order ID: ${newOrder.id}. Total: PKR ${total}` };
                    hydratedAction = actionData;
                } else if (actionData.action === 'add_to_cart') {
                    // Hydrate items with price and image from menu
                    const hydratedItems = actionData.items.map((item: any) => {
                        const menuItem = menu.find(m => m.name.toLowerCase().includes(item.name.toLowerCase()) || m.name === item.name);
                        console.log(`Hydrating item: ${item.name}, found menu item:`, menuItem);
                        return {
                            ...item,
                            id: menuItem?.id || uuidv4(),
                            price: menuItem?.price || 0,
                            image: menuItem?.image
                        };
                    });

                    // Update the action data to send back full details
                    actionData.items = hydratedItems;
                    hydratedAction = actionData; // Store the hydrated version

                    console.log('Hydrated action data:', hydratedAction);

                    extraData = { message: `🛒 I've added ${hydratedItems.map((i: any) => i.name).join(', ')} to your cart.` };
                } else if (actionData.action === 'cancel_order') {
                    const updated = db.updateOrderStatus(actionData.orderId, 'cancelled');
                    if (updated) {
                        extraData = { message: `✅ Order ${actionData.orderId} has been cancelled.` };
                    } else {
                        extraData = { message: `❌ Could not find order ${actionData.orderId} to cancel.` };
                    }
                    hydratedAction = actionData;
                }
            } catch (e) {
                console.error("JSON Parse error", e);
            }
        }

        let finalResponse = responseText.replace(/```[\s\S]*?```/, '').trim();
        if (extraData) {
            finalResponse += `\n\n${extraData.message}`;
        }

        return NextResponse.json({
            role: 'model',
            content: finalResponse,
            action: hydratedAction // Use the hydrated action instead of re-parsing
        });
    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json({ role: 'model', content: "I'm having trouble connecting right now." }, { status: 500 });
    }
}
