from selectorlib import Extractor
import requests
from typing import Dict, List, Any
import re
import time
import random

YAML_STRING = """
products:
    css: 'article.prd'
    xpath: null
    multiple: true
    type: Text
    children:
        title:
            css: 'h3.name'
            xpath: null
            type: Text
        url:
            css: 'a.core'
            xpath: null
            type: Link
        image:
            css: 'img.img'
            xpath: null
            type: Attribute
            attribute: data-src
        rating:
            css: 'div.rev'
            xpath: null
            type: Text
        price:
            css: 'div.prc'
            xpath: null
            type: Text
        original_price:
            css: 'div.old'
            xpath: null
            type: Text
        discount:
            css: 'div.bdg._dsct._sm'
            xpath: null
            type: Text
        is_sponsored:
            css: 'div.bdg._spns'
            xpath: null
            type: Text
        delivery_info:
            css: 'div.shpng'
            xpath: null
            type: Text
        express_delivery:
            css: 'div.bdg._exp'
            xpath: null
            type: Text
"""


def _safe_strip(value):
    return value.strip() if isinstance(value, str) else ""


class JumiaSearchExtractor:
    def __init__(self):
        self._extractor = Extractor.from_yaml_string(YAML_STRING)
        self._user_agents = [
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        ]

    def _scrape(
        self, url: str, headers: Dict[str, str] = None, retries: int = 3
    ) -> Dict[str, Any]:
        if not headers:
            headers = {
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "User-Agent": random.choice(self._user_agents),
                "Connection": "keep-alive",
                "Accept-Language": "en-US,en;q=0.9",
                "Accept-Encoding": "gzip, deflate, br",
                "Upgrade-Insecure-Requests": "1",
                "Sec-Fetch-Dest": "document",
                "Sec-Fetch-Mode": "navigate",
                "Sec-Fetch-Site": "none",
            }

        for attempt in range(retries):
            try:
                # Add random delay to avoid rate limiting
                time.sleep(random.uniform(1, 3))

                response = requests.get(url, headers=headers, timeout=15)

                if response.status_code == 200:
                    return self._extractor.extract(response.text)
                elif response.status_code == 503:
                    print(
                        f"Jumia blocked request (503). Retrying attempt {attempt + 1}/{retries}"
                    )
                    time.sleep(random.uniform(3, 6))
                    continue
                elif response.status_code > 500:
                    raise Exception(
                        f"Page {url} was blocked by Jumia (Status: {response.status_code})"
                    )
                else:
                    print(f"Unexpected status code: {response.status_code}")

            except requests.exceptions.RequestException as e:
                print(f"Request failed (attempt {attempt + 1}/{retries}): {str(e)}")
                if attempt == retries - 1:
                    raise Exception(
                        f"Failed to scrape Jumia after {retries} attempts: {str(e)}"
                    )
                time.sleep(random.uniform(3, 6))

        return {"products": []}

    def _clean_price(self, price_str: str) -> str:
        """Clean and standardize price format"""
        if not price_str:
            return ""

        # Remove extra whitespace and extract price
        cleaned = price_str.strip()

        # Handle Nigerian Naira and convert to USD equivalent
        # Note: This is a simplified conversion, in production you'd use real exchange rates
        if "₦" in cleaned:
            naira_match = re.search(r"₦\s*(\d+[\.,]?\d*)", cleaned)
            if naira_match:
                naira_amount = float(naira_match.group(1).replace(",", ""))
                # Approximate conversion (1 USD = 800 NGN, adjust as needed)
                usd_amount = round(naira_amount / 800, 2)
                return f"${usd_amount}"

        # Extract price using regex (supports various currency formats)
        price_match = re.search(r"[\$€£¥₹]?(\d+[\.,]?\d*)", cleaned)
        if price_match:
            price_value = price_match.group(1).replace(",", ".")
            return f"${price_value}"

        return price_str.strip()

    def _extract_rating(self, rating_str: str) -> float:
        """Extract rating from rating string"""
        if not rating_str:
            return None

        # Look for patterns like "4.5 stars", "4.5 out of 5", etc.
        rating_match = re.search(r"(\d+\.?\d*)", rating_str)
        if rating_match:
            try:
                rating = float(rating_match.group(1))
                # Ensure rating is within valid range (0-5)
                return min(max(rating, 0), 5)
            except ValueError:
                pass
        return None

    def _extract_discount(self, discount_str: str) -> int:
        """Extract discount percentage from discount string"""
        if not discount_str:
            return None

        # Look for percentage patterns
        discount_match = re.search(r"(\d+)%", discount_str)
        if discount_match:
            try:
                return int(discount_match.group(1))
            except ValueError:
                pass
        return None

    def _process_product(self, product: Dict[str, Any]) -> Dict[str, Any]:
        """Process and clean product data"""
        processed = {}
        # Basic information
        processed["title"] = _safe_strip(product.get("title"))
        url = product.get("url", "")
        processed["url"] = (
            f"https://www.jumia.com.ng{url}"
            if url and not url.startswith("http")
            else url
        )

        # Handle image URL
        img_url = product.get("image") or ""
        if img_url:
            if not img_url.startswith("http"):
                processed["image"] = (
                    f"https:{img_url}"
                    if img_url.startswith("//")
                    else f"https://www.jumia.com.ng{img_url}"
                )
            else:
                processed["image"] = img_url
        else:
            processed["image"] = ""

        # Rating
        rating_str = product.get("rating") or ""
        processed["rating"] = self._extract_rating(rating_str)

        # Pricing
        processed["price"] = self._clean_price(product.get("price") or "")
        processed["original_price"] = self._clean_price(
            product.get("original_price") or ""
        )

        # Discount
        discount_str = product.get("discount") or ""
        processed["discount_percentage"] = self._extract_discount(discount_str)

        # Additional info
        processed["is_sponsored"] = bool(product.get("is_sponsored"))
        processed["delivery_info"] = _safe_strip(product.get("delivery_info"))
        processed["express_delivery"] = bool(product.get("express_delivery"))
        processed["source"] = "Jumia"

        # Calculate discount percentage if not already available but have both prices
        if (
            not processed["discount_percentage"]
            and processed["price"]
            and processed["original_price"]
        ):
            try:
                current_price = float(processed["price"].replace("$", ""))
                original_price = float(processed["original_price"].replace("$", ""))
                if original_price > current_price:
                    discount_pct = (
                        (original_price - current_price) / original_price
                    ) * 100
                    processed["discount_percentage"] = round(discount_pct)
            except (ValueError, ZeroDivisionError):
                pass

        return processed

    def search(
        self, query: str, page: int = 1, headers: Dict[str, str] = None
    ) -> Dict[str, List[Dict[str, Any]]]:
        """Search Jumia for products"""
        try:
            # Build search URL
            encoded_query = requests.utils.quote(query)
            url = f"https://www.jumia.com.ng/catalog/?q={encoded_query}&page={page}"

            print(f"Searching Jumia for '{query}' (page {page})")

            raw_data = self._scrape(url, headers)

            if not raw_data or "products" not in raw_data:
                return {"query": query, "page": page, "products": []}

            # Process and filter products
            processed_products = []
            raw_products = raw_data.get("products") or []
            for product in raw_products:
                try:
                    processed = self._process_product(product)

                    # Filter out products with missing essential data
                    if processed.get("title") and processed.get("url"):
                        processed_products.append(processed)

                except Exception as e:
                    print(
                        f"Error processing Jumia product: {type(e).__name__}: {str(e)}"
                    )
                    continue

            print(f"Found {len(processed_products)} valid products from Jumia")

            return {
                "query": query,
                "page": page,
                "products": processed_products,
                "source": "Jumia",
            }

        except Exception as e:
            print(f"Error searching Jumia: {str(e)}")
            return {"query": query, "page": page, "products": [], "error": str(e)}


# # Usage example:
# if __name__ == "__main__":
#     extractor = JumiaSearchExtractor()
#     results = extractor.search("laptop", page=1)

#     print(f"Found {len(results['products'])} products:")
#     for product in results['products']:
#         print(f"Title: {product['title']}")
#         print(f"Price: {product['price']}")
#         print(f"Rating: {product['rating']}")
#         #print(f"Number of ratings: {product['number_of_ratings']}")
#         print(f"Image URL: {product['image']}")
#         print("-" * 50)
