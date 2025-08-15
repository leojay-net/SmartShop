import json
import re
from django.conf import settings
import requests
from rest_framework import status
from rest_framework.response import Response
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny
from .models import ChatHistory
from .serializers import ChatHistorySerializer
from django.core.exceptions import ObjectDoesNotExist
from .utils.key import generate_unique_key
from .utils.products import MultiPlatformSearcher
import os
from dotenv import load_dotenv
from django.utils.html import escape
import google.generativeai as genai

load_dotenv()


class ChatView(GenericAPIView):
    serializer_class = ChatHistorySerializer
    queryset = ChatHistory.objects.all()
    permission_classes = [AllowAny]  # Allow anonymous access to chat

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        self.gemini_api_key = os.environ.get("GEMINI_API_KEY")

        if not self.gemini_api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")

        # Configure Gemini
        genai.configure(api_key=self.gemini_api_key)
        self.model = genai.GenerativeModel("gemini-1.5-flash")

    def post(self, request, format=None):
        serializer = self.get_serializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {"error": serializer.errors}, status=status.HTTP_400_BAD_REQUEST
            )

        try:
            chat_history, created = self.get_or_create_chat_history(
                serializer.validated_data
            )

            user_input = serializer.validated_data.get("input", "")

            # Get AI response using Gemini
            response = self.get_ai_response_gemini(
                user_input, chat_history.history or [], created
            )

            # Save user input to chat history AFTER successful AI response
            self.update_chat_history(chat_history, user_input, "user")

            result = self.process_ai_response(response, chat_history, user_input)
            return result

        except Exception as e:
            import traceback

            print(f"Error in chat: {traceback.format_exc()}")
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def get_or_create_chat_history(self, validated_data):
        email = validated_data["email"]
        session_key = validated_data.get("session_key") or generate_unique_key()

        chat_history, created = ChatHistory.objects.get_or_create(
            email=email, session_key=session_key
        )

        return chat_history, created

    def format_chat_history_for_gemini(self, history):
        """Format chat history for Gemini API"""
        formatted_messages = []

        for message in history:
            if message.get("role") == "user":
                formatted_messages.append(
                    {"role": "user", "parts": [{"text": message["parts"][0]["text"]}]}
                )
            elif message.get("role") == "model":
                formatted_messages.append(
                    {"role": "model", "parts": [{"text": message["parts"][0]["text"]}]}
                )

        return formatted_messages

    def get_ai_response_gemini(self, user_input, chat_history, is_new_session):
        """Get AI response using Google Gemini API"""
        sanitized_input = escape(user_input)

        # System prompt for ChatShop
        system_prompt = (
            """You are ChatShop AI. Your job is to help users shop by returning JSON instructions for product searches.\n\n
            Behavior:\n
            - If the user mentions any product or category, and you have at least the product type (e.g., shoes, laptop), respond with ONLY a JSON object and nothing else.\n
            - JSON schema: {\\"product\\": \\"search query\\", \\"filters\\": {\\"color\\": \\"...\\", \\"price_min\\": 0, \\"price_max\\": 0, \\"style\\": \\"...\\"}}. 'filters' is optional.\n
            - Use details from the user's message to construct the query and filters (type, color, price range, style).\n
            - Ask at most ONE short clarifying question ONLY if you cannot infer a product type. Otherwise, do not chat.\n
            - Never give general shopping advice. Your output should be either the JSON object as above or a single short clarification question if type is unknown.\n\n
            Examples:\n
            User: 'I need black shoes' → {\\"product\\": \\"black shoes\\", \\"filters\\": {\\"color\\": \\"black\\"}}\n
            User: 'gaming laptop under $500' → {\\"product\\": \\"gaming laptop\\", \\"filters\\": {\\"price_max\\": 500}}\n
            User: 'sneaker for running between 50 and 100' → {\\"product\\": \\"running sneaker\\", \\"filters\\": {\\"price_min\\": 50, \\"price_max\\": 100}}\n
            User: 'hello' → 'Hi! What product are you looking for?'\n"""
        )

        try:
            # Start a chat session with Gemini
            if is_new_session or not chat_history:
                # Start new conversation with system prompt
                chat = self.model.start_chat(history=[])

                # Send system prompt as first message (not saved to history)
                system_response = chat.send_message(system_prompt)

                # Send user input
                response = chat.send_message(sanitized_input)
            else:
                # Continue existing conversation
                formatted_history = self.format_chat_history_for_gemini(chat_history)

                # Recreate chat with history
                chat = self.model.start_chat(history=formatted_history)

                # Send user input
                response = chat.send_message(sanitized_input)

            ai_message = response.text

            if not ai_message:
                raise Exception("Empty response from Gemini")

            print(f"Gemini Response: {ai_message}")
            return ai_message

        except Exception as e:
            print(f"Gemini API Error: {str(e)}")
            # Fallback response
            fallback_response = (
                "I'm sorry, I'm having trouble processing your request right now. "
                "Could you please try again? I'm here to help you find the perfect products!"
            )
            return fallback_response

    def process_ai_response(self, ai_response, chat_history, last_user_input):
        """Process AI response and check for product search requests.

        Strategy:
        1) If AI returned a JSON object with {"product": "..."}, use it.
        2) Otherwise, try to infer a product query from the latest user input (and prior context) using simple rules.
        3) If a query is inferred, perform a marketplace search and return products immediately.
        4) If nothing can be inferred, return the AI's text response.
        """
        try:
            # Save AI response to chat history
            self.update_chat_history(chat_history, ai_response, "model")

            print(f"DEBUG: AI Response received: '{ai_response}'")

            # Check if the response contains a JSON product search request
            # Look for various JSON patterns that might indicate a product search
            json_patterns = [
                '{"product":',
                '"product":',
                "{'product':",
                "'product':",
            ]
            
            has_json = any(pattern in ai_response for pattern in json_patterns)
            print(f"DEBUG: JSON patterns found: {has_json}")

            if has_json:
                try:
                    # Try multiple approaches to extract JSON
                    json_data = None
                    
                    # First, try to find JSON with curly braces
                    start_idx = ai_response.find("{")
                    end_idx = ai_response.rfind("}") + 1
                    
                    if start_idx != -1 and end_idx > start_idx:
                        json_str = ai_response[start_idx:end_idx]
                        try:
                            json_data = json.loads(json_str)
                        except json.JSONDecodeError:
                            # Try cleaning up the JSON string
                            json_str = json_str.replace("'", '"')  # Replace single quotes
                            json_data = json.loads(json_str)
                    
                    # If we found valid JSON with a product key, search for products
                    if json_data and "product" in json_data:
                        product_query = json_data["product"]
                        used_filters = json_data.get("filters", {}) if isinstance(json_data, dict) else {}
                        print(f"Extracted product search query: {product_query} with filters: {used_filters}")

                        # Search for products
                        searcher = MultiPlatformSearcher()
                        products = searcher.search_and_sort_products(
                            product_query, num_pages=2
                        )

                        # Apply server-side filtering by color/price/style if provided
                        products = self.filter_products_by_filters(products, used_filters)

                        # Limit to top 10 products
                        top_products = products[:10]
                        print(f"Found {len(top_products)} products for query: {product_query}")

                        summary_text = (
                            f"Here are results for '{product_query}'. "
                            "Want to refine by brand, size, or sort by price/rating?"
                        )

                        response_data = {
                            "ai_response": summary_text,
                            "session_key": chat_history.session_key,
                            "has_products": True,
                            "products": top_products,
                            "search_query": product_query,
                            "applied_filters": used_filters,
                        }

                        return Response(response_data, status=status.HTTP_200_OK)

                except (json.JSONDecodeError, KeyError) as e:
                    print(f"JSON parsing error: {e}")
                    # Continue with regular response

            # Fallback: Try to infer a query from the user's latest input + prior context
            inferred_query, used_filters = self.infer_query_from_context(
                last_user_input, chat_history.history or []
            )
            if inferred_query:
                print(f"DEBUG: Fallback inferred query -> {inferred_query}")
                searcher = MultiPlatformSearcher()
                products = searcher.search_and_sort_products(inferred_query, num_pages=2)

                # Apply server-side filters if available
                products = self.filter_products_by_filters(products, used_filters)

                top_products = products[:10]
                print(
                    f"Fallback search produced {len(top_products)} products for query: {inferred_query}"
                )

                fallback_text = (
                    f"Here are some products for '{inferred_query}'. "
                    "Want to filter by brand, size, or sort by price/rating?"
                )

                response_data = {
                    "ai_response": fallback_text,
                    "session_key": chat_history.session_key,
                    "has_products": True,
                    "products": top_products,
                    "search_query": inferred_query,
                    "applied_filters": used_filters,
                }

                return Response(response_data, status=status.HTTP_200_OK)

            # Regular response without product search
            response_data = {
                "ai_response": ai_response,
                "session_key": chat_history.session_key,
                "has_products": False,
            }

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            print(f"Error processing AI response: {str(e)}")
            return Response(
                {"error": "Failed to process AI response"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

    def update_chat_history(self, chat_history, message, role):
        """Update chat history with new message"""
        try:
            if not chat_history.history:
                chat_history.history = []

            chat_history.history.append({"role": role, "parts": [{"text": message}]})
            chat_history.save()

        except Exception as e:
            print(f"Error updating chat history: {str(e)}")
            raise

    # -------------------- Fallback helpers --------------------
    def infer_query_from_context(self, last_user_input, history_messages):
        """Infer a product search query from the latest user input and prior context.

        Returns: (query: str | None, filters: dict)
        """
        filters = self.extract_structured_filters(last_user_input)

        # If we couldn't determine a product type, look back into recent user messages
        if not filters.get("type"):
            for msg in reversed(history_messages[-6:]):  # look at last ~6 messages
                if msg.get("role") == "user":
                    more = self.extract_structured_filters(msg.get("parts", [{}])[0].get("text", ""))
                    # Fill missing pieces only
                    for k, v in more.items():
                        if v and not filters.get(k):
                            filters[k] = v

        # Decide if we have enough to search: at least a type/category-like token
        if not filters.get("type"):
            return None, filters

        query = self.build_query_from_filters(filters)
        return query, filters

    def extract_structured_filters(self, text):
        """Very light-weight NLP to pull out type, color, and price range from user text."""
        t = (text or "").lower()

        # Colors (common)
        colors = [
            "black","white","red","blue","green","yellow","purple","pink","orange","brown","grey","gray",
            "gold","silver","beige","navy","maroon","teal","khaki","cream","ivory"
        ]
        color = None
        for c in colors:
            if re.search(rf"\b{re.escape(c)}\b", t):
                color = c
                break

        # Product types / categories (extendable)
        type_aliases = {
            "sneaker": ["sneaker", "sneakers", "trainer", "trainers"],
            "shoe": ["shoe", "shoes", "footwear"],
            "boot": ["boot", "boots"],
            "sandal": ["sandal", "sandals"],
            "loafer": ["loafer", "loafers"],
            "heel": ["heel", "heels"],
            "laptop": ["laptop", "notebook"],
            "phone": ["phone", "smartphone", "iphone", "android"],
            "headphones": ["headphone", "headphones", "earbud", "earbuds", "earphone", "earphones"],
            "tv": ["tv", "television"],
            "tablet": ["tablet", "ipad"],
            "camera": ["camera"],
            "watch": ["watch", "smartwatch"],
            "bag": ["bag", "backpack", "handbag"],
            "dress": ["dress"],
            "jacket": ["jacket", "coat"],
            "jeans": ["jeans", "denim"],
        }
        ptype = None
        for canon, kws in type_aliases.items():
            for kw in kws:
                if re.search(rf"\b{re.escape(kw)}\b", t):
                    # choose more specific type when possible (e.g., sneaker vs shoe)
                    if ptype in (None, "shoe") and canon == "sneaker":
                        ptype = canon
                    elif ptype is None:
                        ptype = canon
        # Style hints
        style = None
        styles = ["running", "sport", "sporty", "casual", "formal", "gaming", "wireless", "bluetooth", "noise cancelling", "high-top", "low-top"]
        for s in styles:
            if re.search(rf"\b{re.escape(s)}\b", t):
                style = s
                break

        # Price extraction
        price_min = None
        price_max = None
        # $X - $Y or X-Y
        m = re.search(r"(?:\$?\s*(\d+[\.,]?\d*)\s*(?:-|to|and)\s*\$?\s*(\d+[\.,]?\d*))", t)
        if m:
            a, b = m.group(1), m.group(2)
            try:
                price_min = float(a.replace(",", ""))
                price_max = float(b.replace(",", ""))
                if price_min > price_max:
                    price_min, price_max = price_max, price_min
            except Exception:
                pass
        # under/below/less than X
        if price_max is None:
            m = re.search(r"\b(under|below|less than)\s*\$?\s*(\d+[\.,]?\d*)", t)
            if m:
                try:
                    price_max = float(m.group(2).replace(",", ""))
                except Exception:
                    pass
        # over/above/more than X
        if price_min is None:
            m = re.search(r"\b(over|above|more than)\s*\$?\s*(\d+[\.,]?\d*)", t)
            if m:
                try:
                    price_min = float(m.group(2).replace(",", ""))
                except Exception:
                    pass

        filters = {
            "type": ptype,
            "color": color,
            "style": style,
            "price_min": price_min,
            "price_max": price_max,
        }

        return filters

    def build_query_from_filters(self, filters: dict) -> str:
        parts = []
        if filters.get("color"):
            parts.append(filters["color"])
        if filters.get("style"):
            parts.append(filters["style"])
        if filters.get("type"):
            parts.append(filters["type"])

        # Budget phrasing to help scrapers; keep concise
        budget = None
        if filters.get("price_min") and filters.get("price_max"):
            budget = f"between {int(filters['price_min'])} and {int(filters['price_max'])} dollars"
        elif filters.get("price_max"):
            budget = f"under {int(filters['price_max'])} dollars"
        elif filters.get("price_min"):
            budget = f"over {int(filters['price_min'])} dollars"

        if budget:
            parts.append(budget)

        # Ensure non-empty
        query = " ".join([p for p in parts if p]).strip()
        return query if query else filters.get("type") or ""

    def filter_products_by_filters(self, products, filters: dict):
        """Apply simple color and price filters on scraped products to improve relevance."""
        if not filters:
            return products

        def parse_price(p):
            raw = p.get("price") or ""
            m = re.search(r"[\d,.]+", raw)
            if not m:
                return None
            try:
                return float(m.group(0).replace(",", ""))
            except Exception:
                return None

        color = (filters.get("color") or "").lower() or None
        price_min = filters.get("price_min")
        price_max = filters.get("price_max")

        out = []
        for p in products:
            # Color filter: check in title if present
            if color:
                title = (p.get("title") or "").lower()
                if color not in title:
                    continue
            # Price filters
            price = parse_price(p)
            if price_min is not None and (price is None or price < price_min):
                continue
            if price_max is not None and (price is None or price > price_max):
                continue
            out.append(p)

        # If filters eliminated everything, fall back to original list
        return out or products


class ChatGetView(GenericAPIView):
    serializer_class = ChatHistorySerializer
    queryset = ChatHistory.objects.all()
    permission_classes = [AllowAny]  # Allow anonymous access to chat history

    def get(self, request, id=None, email=None, session_key=None):
        try:
            if email and session_key:
                chat_history = ChatHistory.objects.filter(
                    email=email, session_key=session_key
                )
            elif email:
                chat_history = ChatHistory.objects.filter(email=email)
            elif session_key:
                chat_history = ChatHistory.objects.filter(session_key=session_key)
            else:
                chat_history = ChatHistory.objects.all()

            serializer = ChatHistorySerializer(chat_history, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as e:
            # print(9)
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def delete(self, request, id=None, email=None, session_key=None):
        try:
            if email and session_key:
                chat_history = ChatHistory.objects.filter(
                    email=email, session_key=session_key
                )
            elif email:
                chat_history = ChatHistory.objects.filter(email=email)
            elif session_key:
                chat_history = ChatHistory.objects.filter(session_key=session_key)
            else:
                return Response(
                    {"error": "Email or session_key is required for deletion"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not chat_history.exists():
                return Response(
                    {"error": "Chat history not found"},
                    status=status.HTTP_404_NOT_FOUND,
                )

            chat_history.delete()
            return Response(
                {"message": "Chat history deleted successfully"},
                status=status.HTTP_204_NO_CONTENT,
            )

        except Exception as e:
            # print(10)
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def put(self, request, id=None, email=None, session_key=None):
        try:
            if not (email and session_key):
                return Response(
                    {"error": "Both email and session_key are required for update"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            chat_history = ChatHistory.objects.filter(
                email=email, session_key=session_key
            ).first()
            if not chat_history:
                return Response(
                    {"error": "Chat history not found"},
                    status=status.HTTP_404_NOT_FOUND,
                )

            serializer = ChatHistorySerializer(chat_history, data=request.data)
            if serializer.is_valid():
                serializer.save()
                return Response(serializer.data, status=status.HTTP_200_OK)
            # print(11)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            # print(12)
            return Response(
                {"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
