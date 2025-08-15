from selectorlib import Extractor
import requests
from typing import Dict, List, Any
import re
import time
import random

YAML_STRING = """
products:
    css: 'div[data-component-type="s-search-result"]'
    xpath: null
    multiple: true
    type: Text
    children:
        title:
            css: 'h2 a.a-link-normal.a-text-normal'
            xpath: null
            type: Text
        url:
            css: 'h2 a.a-link-normal.a-text-normal'
            xpath: null
            type: Link
        image:
            css: 'img.s-image'
            xpath: null
            type: Attribute
            attribute: src
        rating:
            css: 'div.a-row.a-size-small span:nth-of-type(1)'
            xpath: null
            type: Attribute
            attribute: aria-label
        number_of_ratings:
            css: 'div.a-row.a-size-small span:nth-of-type(2)'
            xpath: null
            type: Attribute
            attribute: aria-label
        price:
            css: 'span.a-price:nth-of-type(1) span.a-offscreen'
            xpath: null
            type: Text
        original_price:
            css: 'span.a-price.a-text-price span.a-offscreen'
            xpath: null
            type: Text
        discount:
            css: 'span.a-price ~ span.a-letter-space + span'
            xpath: null
            type: Text
        is_sponsored:
            css: 'span.s-label-popover-default'
            xpath: null
            type: Text
        delivery_info:
            css: 'div.a-row.a-size-base.a-color-secondary.s-align-children-center > span.a-color-base'
            xpath: null
            type: Text
        prime_eligible:
            css: 'span.a-icon-prime'
            xpath: null
            type: Text
"""


def _safe_strip(value):
    return value.strip() if isinstance(value, str) else ""


class AmazonSearchExtractor:
    def __init__(self):
        self._extractor = Extractor.from_yaml_string(YAML_STRING)
        self._user_agents = [
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        ]

    def _scrape(
        self, url: str, headers: Dict[str, str] = None, retries: int = 2
    ) -> Dict[str, Any]:
        """Scrape Amazon with improved blocking detection and graceful degradation"""
        if not headers:
            headers = {
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Sec-Fetch-Site": "none",
                "Host": "www.amazon.com",
                "Accept-Language": "en-US,en;q=0.9",
                "Sec-Fetch-Mode": "navigate",
                "Accept-Encoding": "gzip, deflate, br",
                "User-Agent": random.choice(self._user_agents),
                "Connection": "keep-alive",
                "Upgrade-Insecure-Requests": "1",
                "Sec-Fetch-Dest": "document",
                # Additional headers to appear more like a real browser
                "Cache-Control": "max-age=0",
                "sec-ch-ua": '"Not_A Brand";v="8", "Chromium";v="120"',
                "sec-ch-ua-mobile": "?0",
                "sec-ch-ua-platform": '"macOS"',
            }

        for attempt in range(retries):
            try:
                # Increased delay and more randomization to avoid detection
                base_delay = 2 + (attempt * 1.5)  # Progressive backoff
                time.sleep(random.uniform(base_delay, base_delay + 2))

                response = requests.get(url, headers=headers, timeout=15)

                if response.status_code == 200:
                    extracted = self._extractor.extract(response.text)
                    # Validate that we actually got products (not a CAPTCHA/block page)
                    if extracted and extracted.get("products"):
                        return extracted
                    else:
                        print(
                            f"Amazon response appears to be blocked (no products found), attempt {attempt + 1}"
                        )
                        if attempt < retries - 1:
                            continue

                elif response.status_code in [503, 429, 403]:
                    print(
                        f"Amazon blocked request (Status: {response.status_code}). Attempt {attempt + 1}/{retries}"
                    )
                    if attempt < retries - 1:
                        # Longer delay for blocked requests
                        time.sleep(random.uniform(5, 10))
                        continue

                elif response.status_code >= 400:
                    print(f"Amazon request failed with status {response.status_code}")
                    if attempt < retries - 1:
                        time.sleep(random.uniform(3, 6))
                        continue
                else:
                    print(f"Unexpected Amazon status code: {response.status_code}")

            except requests.exceptions.Timeout:
                print(f"Amazon request timeout (attempt {attempt + 1}/{retries})")
                if attempt < retries - 1:
                    time.sleep(random.uniform(3, 6))
                    continue
            except requests.exceptions.RequestException as e:
                print(
                    f"Amazon request failed (attempt {attempt + 1}/{retries}): {str(e)}"
                )
                if attempt < retries - 1:
                    time.sleep(random.uniform(4, 8))
                    continue

        # If all attempts failed, return empty but don't crash
        print(
            "Amazon scraping failed after all retries - likely blocked. Returning empty results."
        )
        return {"products": []}

    def _clean_price(self, price_str: str) -> str:
        """Clean and standardize price format"""
        if not price_str:
            return ""

        # Remove extra whitespace and common price prefixes
        cleaned = price_str.strip().replace("₹", "$").replace(",", "")

        # Extract price using regex
        price_match = re.search(r"[\$]?(\d+\.?\d*)", cleaned)
        if price_match:
            return f"${price_match.group(1)}"

        return price_str.strip()

    def _extract_rating(self, rating_str: str) -> float:
        """Extract numerical rating from rating string"""
        if not rating_str:
            return None

        # Extract rating number from strings like "4.5 out of 5 stars"
        rating_match = re.search(r"(\d+\.?\d*)", rating_str)
        if rating_match:
            try:
                return float(rating_match.group(1))
            except ValueError:
                pass
        return None

    def _extract_num_ratings(self, num_ratings_str: str) -> int:
        """Extract number of ratings from string"""
        if not num_ratings_str:
            return None

        # Remove commas and extract numbers
        cleaned = num_ratings_str.replace(",", "").strip()
        num_match = re.search(r"(\d+)", cleaned)
        if num_match:
            try:
                return int(num_match.group(1))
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
            f"https://www.amazon.com{url}"
            if url and not url.startswith("http")
            else url
        )
        processed["image"] = _safe_strip(product.get("image"))

        # Rating and reviews
        rating_str = product.get("rating") or ""
        processed["rating"] = self._extract_rating(rating_str)

        num_ratings_str = product.get("number_of_ratings") or ""
        processed["number_of_ratings"] = self._extract_num_ratings(num_ratings_str)

        # Pricing
        processed["price"] = self._clean_price(product.get("price") or "")
        processed["original_price"] = self._clean_price(
            product.get("original_price") or ""
        )

        # Additional info
        processed["is_sponsored"] = bool(product.get("is_sponsored"))
        processed["delivery_info"] = _safe_strip(product.get("delivery_info"))
        processed["prime_eligible"] = bool(product.get("prime_eligible"))
        processed["source"] = "Amazon"

        # Calculate discount percentage if available
        if processed["price"] and processed["original_price"]:
            try:
                current_price = float(processed["price"].replace("$", ""))
                original_price = float(processed["original_price"].replace("$", ""))
                if original_price > current_price:
                    discount_pct = (
                        (original_price - current_price) / original_price
                    ) * 100
                    processed["discount_percentage"] = round(discount_pct, 1)
            except (ValueError, ZeroDivisionError):
                processed["discount_percentage"] = None

        return processed

    def search(
        self, query: str, page: int = 1, headers: Dict[str, str] = None
    ) -> Dict[str, List[Dict[str, Any]]]:
        """Search Amazon for products"""
        try:
            # Build search URL
            encoded_query = requests.utils.quote(query)
            url = f"https://www.amazon.com/s?k={encoded_query}&page={page}"

            print(f"Searching Amazon for '{query}' (page {page})")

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
                    print(f"Error processing product: {type(e).__name__}: {str(e)}")
                    continue

            print(f"Found {len(processed_products)} valid products from Amazon")

            return {
                "query": query,
                "page": page,
                "products": processed_products,
                "source": "Amazon",
            }

        except Exception as e:
            print(f"Error searching Amazon: {str(e)}")
            return {"query": query, "page": page, "products": [], "error": str(e)}
