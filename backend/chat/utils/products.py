import time
import re
from operator import itemgetter
from .SearchAmazon import AmazonSearchExtractor
from .SearchAliexpress import AliExpressSearchExtractor
from .SearchJumia import JumiaSearchExtractor


class MultiPlatformSearcher:
    def __init__(self):
        self.extractors = [
            JumiaSearchExtractor(),  # Only use Jumia for now since Amazon/AliExpress are blocked
            # AmazonSearchExtractor(),
            # AliExpressSearchExtractor(),
        ]

    def search_and_sort_products(
        self, query, num_pages=3, sort_criteria=[("price", False), ("rating", True)]
    ):
        """Search all extractors and sort results.

        Previous implementation dropped any product missing the active sort field (e.g. rating).
        Many scraped items (especially from Jumia / Amazon when blocked) lack ratings, causing the
        frontend to receive an empty list when ordering by rating. Instead we now keep all products
        and assign fallback sortable values so items without the field appear at the end while still
        being shown to users.
        """

        all_products = []

        for extractor in self.extractors:
            extractor_name = extractor.__class__.__name__.replace("SearchExtractor", "")

            for page in range(1, num_pages + 1):
                print(f"Searching {extractor_name} page {page}...")
                try:
                    results = extractor.search(query, page)
                    prod_list = results.get("products", [])

                    # Basic normalization: ensure expected keys exist (avoid KeyErrors later)
                    for p in prod_list:
                        if "source" not in p:
                            p["source"] = extractor_name.lower()

                    all_products.extend(prod_list)
                    print(
                        f"Retrieved {len(prod_list)} products from {extractor_name} page {page}"
                    )

                except Exception as e:
                    print(f"Error searching {extractor_name} page {page}: {e}")
                    # Continue with other extractors instead of stopping
                    continue

                # Reduced delay - only Jumia now so can be faster
                time.sleep(0.5)

        # Prepare products for sorting (do NOT filter out missing fields)
        # Build a map for quick reverse lookup
        criteria_map = {field: reverse for field, reverse in sort_criteria}

        for product in all_products:
            for field, reverse in sort_criteria:
                try:
                    if field == "price":
                        raw_price = product.get("price") or ""
                        # Extract first numeric value
                        match = re.search(r"[\d,.]+", raw_price)
                        if match:
                            numeric = match.group(0).replace(",", "")
                            value = float(numeric)
                        else:
                            value = None
                        # Missing price: push to end (large for asc, small for desc)
                        if value is None:
                            product[f"{field}_sort"] = 1e12 if not reverse else -1
                        else:
                            product[f"{field}_sort"] = value
                    elif field in ["rating", "number_of_ratings"]:
                        raw_rating = product.get(field)
                        try:
                            value = (
                                float(raw_rating)
                                if raw_rating not in (None, "", "-")
                                else None
                            )
                        except ValueError:
                            value = None
                        # Missing rating: push to end (low for desc, high for asc)
                        if value is None:
                            product[f"{field}_sort"] = -1 if reverse else 1e12
                        else:
                            product[f"{field}_sort"] = value
                    else:
                        product[f"{field}_sort"] = product.get(field) or ""
                except Exception as e:
                    # On any unexpected parsing issue, assign fallback that pushes item to end
                    product[f"{field}_sort"] = -1 if reverse else 1e12

        # Perform multi-key sort (stable by applying in reverse order)
        sortable_products = list(all_products)  # shallow copy
        for field, reverse in reversed(sort_criteria):
            sortable_products.sort(key=itemgetter(f"{field}_sort"), reverse=reverse)

        return sortable_products

    # @staticmethod
    # def print_product(product):
    #     print(f"Title: {product['title']}")
    #     print(f"Price: {product['price']}")
    #     print(f"Rating: {product['rating']}")
    #     print(f"Number of Ratings: {product['number_of_ratings']}" or f'Number of Ratings: {None}')
    #     print(f"URL: {product['url']}")
    #     print(f"Image URL: {product['image']}")
    #     print(f"Source: {product.get('source', 'Unknown')}")
    #     print("-" * 50)


# if __name__ == "__main__":
#     start = time.time()
#     searcher = MultiPlatformSearcher()

#     query = input("Enter your search query: ")
#     num_pages = int(input("Enter the number of pages to search per site (default 3): ") or 3)

#     # Example sort criteria: first by price (ascending), then by rating (descending)
#     sort_criteria = [('price', False), ('rating', True)]

#     products = searcher.search_and_sort_products(query, num_pages, sort_criteria)
#     print(products)
#     stop = time.time()
#     print(f"\nFound {len(products)} products. Sorted by multiple criteria: {sort_criteria}")
#     print("\n\nTIME_TAKEN: ", stop-start, "\n\n")
#     for product in products[:10]:  # Print top 10 results
#         MultiPlatformSearcher.print_product(product)

#     print(f"Total products: {len(products)}")
