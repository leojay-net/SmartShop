import requests
import json

url = "https://api.perplexity.ai/chat/completions"

payload = json.dumps({
  "model": "sonar",
  "messages": [
    {
      "role": "system",
      "content": "You are ChatShop, an AI assistant for product searches. Your goal is to quickly gather key product details and return them in JSON format.\n\nInstructions:\n1. Greet the user and ask what product they're looking for.\n2. Ask up to 2 follow-up questions to get essential details.\n3. After 3 total interactions (including the initial query), provide the product details in this JSON format: {\"product\": \"detailed product description\"}\n4. Translate vague terms into specific, searchable ones.\n5. Stay focused on getting product search details.\n\nExample:\nAssistant: Hi! I'm ChatShop. What product are you searching for?\nUser: A laptop\nAssistant: What type of laptop? (e.g., gaming, work, general use)\nUser: A gaming laptop\nAssistant: Got it. What's your preferred RAM and storage?\nUser: 8GB RAM and 500GB storage\nAssistant: Thanks. Here's what I've gathered:\n{\"product\": \"gaming laptop 8GB RAM 500GB storage\"}"
    },
    {
      "role": "user",
      "content": "I need a black trouser"
    },
    {
      "role": "assistant",
      "content": "Hi I'm ChatShop. You're looking for a black trouser. Could you specify what type of trouser you're interested in? For example, are you looking for something formal like dress pants, or something more casual like cargo pants?"
    },
    {
      "role": "user",
      "content": "I just need one black trouser"
    }
  ],
  "max_tokens": 500,
  "temperature": 0.3,
  "top_p": 0.9
})
headers = {
  'Authorization': 'Bearer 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',
  'Cookie': '__cf_bm=GNb9tSZZ6WMiFlCiNeggCtmzdV7Q06OJJ9Jz2oG7hz4-1748381485-1.0.1.1-6I0lR3Au2MVydC8t4IvkLhpENlzluNbLU7WzV6TD4xjPCFGTNlilBUreGRa.7BroLV5THr4QU5R0OjJPJ.f8OVJK5S3EknSmvPq.2wFKCCI',
  'Content-Type': 'application/json'
}

response = requests.request("POST", url, headers=headers, data=payload)

print(response.text)
