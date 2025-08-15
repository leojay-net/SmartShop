from selectorlib import Extractor
import requests
import re
from typing import Dict, List, Any
import time
import random

YAML_STRING = """
products:
    css: 'div.search-item-card-wrapper-gallery'
    xpath: null
    multiple: true
    type: Text
    children:
        title:
            css: 'h3.multi--titleText--nXeOvyr'
            xpath: null
            type: Text
        url:
            css: 'a.multi--container--1UZxxHY'
            xpath: null
            type: Link
        image:
            css: 'img.images--item--3XZa6xf'
            xpath: null
            type: Attribute
            attribute: src
        rating:
            css: 'span.multi--starRating--3cN4Lu6'
            xpath: null
            type: Text
        star_divs:
            css: 'div.multi--progress--2E4WzbQ'
            xpath: null
            multiple: true
            type: HTML
        number_of_ratings:
            css: 'span.multi--trade--Ktbl2jB'
            xpath: null
            type: Text
        price:
            css: 'div.multi--price-sale--U-S0jtj'
            xpath: null
            type: Text
        original_price:
            css: 'div.multi--price-original--1zEQqOK'
            xpath: null
            type: Text
        discount:
            css: 'span.multi--discount--1Bn8G39'
            xpath: null
            type: Text
        shipping:
            css: 'span.multi--price-ship--2ZycSt0'
            xpath: null
            type: Text
        store_name:
            css: 'a.cards--storeLink--XkKUQFS'
            xpath: null
            type: Text
        choice_label:
            css: 'span.multi--choice--3cN4Lu6'
            xpath: null
            type: Text
"""


def _safe_strip(value):
    return value.strip() if isinstance(value, str) else ""


class AliExpressSearchExtractor:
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
        """Scrape AliExpress with improved blocking detection and graceful degradation"""
        if not headers:
            headers = {
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "User-Agent": random.choice(self._user_agents),
                "Connection": "keep-alive",
                "Accept-Language": "en-US,en;q=0.9",
                "Accept-Encoding": "gzip, deflate, br",
                "Upgrade-Insecure-Requests": "1",
                # Additional anti-detection headers
                "Cache-Control": "max-age=0",
                "sec-ch-ua": '"Not_A Brand";v="8", "Chromium";v="120"',
                "sec-ch-ua-mobile": "?0",
            }

        for attempt in range(retries):
            try:
                # Progressive delay with randomization
                base_delay = 2 + (attempt * 1.5)
                time.sleep(random.uniform(base_delay, base_delay + 2))

                response = requests.get(url, headers=headers, timeout=15)

                if response.status_code == 200:
                    extracted = self._extractor.extract(response.text)
                    # Validate extraction worked
                    if extracted and extracted.get("products"):
                        return extracted
                    else:
                        print(
                            f"AliExpress response appears blocked (no products), attempt {attempt + 1}"
                        )
                        if attempt < retries - 1:
                            continue

                elif response.status_code in [503, 429, 403]:
                    print(
                        f"AliExpress blocked request (Status: {response.status_code}). Attempt {attempt + 1}/{retries}"
                    )
                    if attempt < retries - 1:
                        time.sleep(random.uniform(5, 10))
                        continue

                else:
                    print(f"AliExpress unexpected status: {response.status_code}")
                    if attempt < retries - 1:
                        time.sleep(random.uniform(3, 6))
                        continue

            except requests.exceptions.Timeout:
                print(f"AliExpress timeout (attempt {attempt + 1}/{retries})")
                if attempt < retries - 1:
                    time.sleep(random.uniform(3, 6))
                    continue
            except requests.exceptions.RequestException as e:
                print(
                    f"AliExpress request failed (attempt {attempt + 1}/{retries}): {str(e)}"
                )
                if attempt < retries - 1:
                    time.sleep(random.uniform(4, 8))
                    continue

        # Graceful degradation
        print(
            "AliExpress scraping failed after all retries - likely blocked. Returning empty results."
        )
        return {"products": []}

    def _clean_price(self, price_str: str) -> str:
        """Clean and standardize price format"""
        if not price_str:
            return ""

        # Remove extra whitespace and extract price
        cleaned = price_str.strip()

        # Extract price using regex (supports various currency formats)
        price_match = re.search(r"[\$€£¥₹]?(\d+[\.,]?\d*)", cleaned)
        if price_match:
            price_value = price_match.group(1).replace(",", ".")
            return f"${price_value}"

        return price_str.strip()

    def _extract_rating_from_stars(self, star_divs: List[str]) -> float:
        """Extract rating from star div elements"""
        if not star_divs or not isinstance(star_divs, list):
            return None

        try:
            full_stars = 0
            partial_star = 0

            for div in star_divs:
                if "width:10px" in div or "width: 10px" in div:
                    full_stars += 1
                else:
                    # Look for partial stars
                    width_match = re.search(r"width:\s*(\d+(?:\.\d+)?)px", div)
                    if width_match:
                        width = float(width_match.group(1))
                        if width < 10:
                            partial_star = width / 10
                            break

            return (
                round(full_stars + partial_star, 1)
                if full_stars > 0 or partial_star > 0
                else None
            )

        except Exception as e:
            print(f"Error extracting rating from stars: {str(e)}")
            return None

    def _extract_num_ratings(self, num_ratings_str: str) -> int:
        """Extract number of ratings/orders from string"""
        if not num_ratings_str:
            return None

        # Remove commas and extract numbers
        cleaned = num_ratings_str.replace(",", "").replace("+", "").strip()

        # Look for patterns like "1,234 orders", "567 sold", etc.
        num_match = re.search(r"(\d+)", cleaned)
        if num_match:
            try:
                num = int(num_match.group(1))

                # Convert to higher numbers if "k" or similar suffixes
                if "k" in cleaned.lower():
                    num *= 1000
                elif "m" in cleaned.lower():
                    num *= 1000000

                return num
            except ValueError:
                pass
        return None

    def _process_product(self, product: Dict[str, Any]) -> Dict[str, Any]:
        """Process and clean product data"""
        processed = {}
        # Basic information
        processed["title"] = _safe_strip(product.get("title"))
        url = product.get("url", "")
        processed["url"] = f"https:{url}" if url and not url.startswith("http") else url

        img_url = product.get("image") or ""
        processed["image"] = (
            f"https:{img_url}"
            if img_url and not img_url.startswith("http")
            else img_url
        )

        # Rating extraction
        star_divs = product.get("star_divs")
        rating_from_stars = self._extract_rating_from_stars(star_divs)

        # Try to get rating from text as backup
        rating_text = product.get("rating") or ""
        rating_from_text = None
        if rating_text:
            rating_match = re.search(r"(\d+\.?\d*)", rating_text)
            if rating_match:
                try:
                    rating_from_text = float(rating_match.group(1))
                except ValueError:
                    pass

        processed["rating"] = rating_from_stars or rating_from_text

        # Number of ratings/orders
        num_ratings_str = product.get("number_of_ratings") or ""
        processed["number_of_ratings"] = self._extract_num_ratings(num_ratings_str)

        # Pricing
        processed["price"] = self._clean_price(product.get("price") or "")
        processed["original_price"] = self._clean_price(
            product.get("original_price") or ""
        )

        # Additional info
        processed["discount"] = _safe_strip(product.get("discount"))
        processed["shipping"] = _safe_strip(product.get("shipping"))
        processed["store_name"] = _safe_strip(product.get("store_name"))
        processed["choice_label"] = _safe_strip(product.get("choice_label"))
        processed["source"] = "AliExpress"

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
        """Search AliExpress for products"""
        try:
            # Build search URL
            encoded_query = requests.utils.quote(query)
            url = f"https://www.aliexpress.com/wholesale?SearchText={encoded_query}&page={page}"

            print(f"Searching AliExpress for '{query}' (page {page})")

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
                        f"Error processing AliExpress product: {type(e).__name__}: {str(e)}"
                    )
                    continue

            print(f"Found {len(processed_products)} valid products from AliExpress")

            return {
                "query": query,
                "page": page,
                "products": processed_products,
                "source": "AliExpress",
            }

        except Exception as e:
            print(f"Error searching AliExpress: {str(e)}")
            return {"query": query, "page": page, "products": [], "error": str(e)}
