const options = {
  method: 'POST',
  headers: {Authorization: 'Bearer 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', 'Content-Type': 'application/json'},
  body: '{"model":"sonar","messages":[{"role":"system","content":"Be precise and concise."},{"role":"user","content":"How many stars are there in our galaxy?"}],"max_tokens":123,"temperature":0.2,"top_p":0.9,"search_domain_filter":["<any>"],"return_images":false,"return_related_questions":false,"search_recency_filter":"<string>","top_k":0,"stream":false,"presence_penalty":0,"frequency_penalty":1,"response_format":{},"web_search_options":{"search_context_size":"low"}}'
};

fetch('https://api.perplexity.ai/chat/completions', options)
  .then(response => console.log(response))
  .catch(err => console.error(err));