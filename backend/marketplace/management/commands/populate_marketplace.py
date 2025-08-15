from django.core.management.base import BaseCommand
from marketplace.models import Category, Product, FeaturedProduct
from decimal import Decimal
import random


class Command(BaseCommand):
    help = "Populate marketplace with sample data"

    def handle(self, *args, **options):
        self.stdout.write("Creating sample marketplace data...")

        # Create categories
        categories_data = [
            {
                "name": "Electronics",
                "description": "Smartphones, laptops, tablets and more",
            },
            {"name": "Fashion", "description": "Clothing, shoes, and accessories"},
            {
                "name": "Home & Garden",
                "description": "Furniture, home decor, and garden tools",
            },
            {
                "name": "Sports & Outdoors",
                "description": "Sports equipment and outdoor gear",
            },
            {"name": "Books & Media", "description": "Books, movies, music, and games"},
            {
                "name": "Health & Beauty",
                "description": "Cosmetics, personal care, and health products",
            },
            {
                "name": "Toys & Games",
                "description": "Toys, games, and educational materials",
            },
            {
                "name": "Automotive",
                "description": "Car accessories and automotive parts",
            },
        ]

        categories = []
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data["name"], defaults={"description": cat_data["description"]}
            )
            categories.append(category)
            if created:
                self.stdout.write(f"Created category: {category.name}")

        # Sample products data
        products_data = [
            # Electronics
            {
                "name": "iPhone 15 Pro",
                "category": "Electronics",
                "price": "999.99",
                "description": "Latest iPhone with titanium design and A17 Pro chip",
            },
            {
                "name": "Samsung Galaxy S24",
                "category": "Electronics",
                "price": "899.99",
                "description": "Premium Android smartphone with AI features",
            },
            {
                "name": "MacBook Air M3",
                "category": "Electronics",
                "price": "1299.99",
                "description": "13-inch laptop with M3 chip and all-day battery",
            },
            {
                "name": "Sony WH-1000XM5",
                "category": "Electronics",
                "price": "399.99",
                "description": "Wireless noise-canceling headphones",
            },
            # Fashion
            {
                "name": "Nike Air Max 270",
                "category": "Fashion",
                "price": "149.99",
                "description": "Comfortable running shoes with Max Air unit",
            },
            {
                "name": "Levi's 501 Jeans",
                "category": "Fashion",
                "price": "89.99",
                "description": "Classic straight-leg jeans",
            },
            {
                "name": "Adidas Hoodie",
                "category": "Fashion",
                "price": "79.99",
                "description": "Comfortable cotton blend hoodie",
            },
            # Home & Garden
            {
                "name": "IKEA Desk Lamp",
                "category": "Home & Garden",
                "price": "29.99",
                "description": "Adjustable LED desk lamp",
            },
            {
                "name": "Plant Pot Set",
                "category": "Home & Garden",
                "price": "24.99",
                "description": "Set of 3 ceramic plant pots",
            },
            {
                "name": "Coffee Table",
                "category": "Home & Garden",
                "price": "199.99",
                "description": "Modern glass coffee table",
            },
            # Sports & Outdoors
            {
                "name": "Yoga Mat",
                "category": "Sports & Outdoors",
                "price": "39.99",
                "description": "Non-slip exercise yoga mat",
            },
            {
                "name": "Dumbbells Set",
                "category": "Sports & Outdoors",
                "price": "149.99",
                "description": "Adjustable dumbbells 5-50 lbs",
            },
            # Books & Media
            {
                "name": "Python Programming Book",
                "category": "Books & Media",
                "price": "49.99",
                "description": "Learn Python programming from scratch",
            },
            {
                "name": "Wireless Keyboard",
                "category": "Electronics",
                "price": "79.99",
                "description": "Bluetooth mechanical keyboard",
            },
            # Health & Beauty
            {
                "name": "Skincare Set",
                "category": "Health & Beauty",
                "price": "59.99",
                "description": "Complete skincare routine set",
            },
            {
                "name": "Electric Toothbrush",
                "category": "Health & Beauty",
                "price": "129.99",
                "description": "Rechargeable electric toothbrush",
            },
            # Toys & Games
            {
                "name": "LEGO Architecture Set",
                "category": "Toys & Games",
                "price": "89.99",
                "description": "Build famous landmarks with LEGO",
            },
            {
                "name": "Board Game Collection",
                "category": "Toys & Games",
                "price": "34.99",
                "description": "Family board game for 2-6 players",
            },
            # Automotive
            {
                "name": "Car Phone Mount",
                "category": "Automotive",
                "price": "24.99",
                "description": "Magnetic car phone holder",
            },
            {
                "name": "Dash Cam",
                "category": "Automotive",
                "price": "99.99",
                "description": "HD dashboard camera with night vision",
            },
        ]

        # Create products
        products = []
        for prod_data in products_data:
            category = Category.objects.get(name=prod_data["category"])
            product, created = Product.objects.get_or_create(
                name=prod_data["name"],
                defaults={
                    "category": category,
                    "price": Decimal(prod_data["price"]),
                    "description": prod_data["description"],
                    "stock_quantity": random.randint(10, 100),
                    "is_available": True,
                },
            )
            products.append(product)
            if created:
                self.stdout.write(f"Created product: {product.name}")

        # Create featured products (random selection)
        featured_products = random.sample(products, min(8, len(products)))
        for product in featured_products:
            featured, created = FeaturedProduct.objects.get_or_create(
                product=product, defaults={"is_active": True}
            )
            if created:
                self.stdout.write(f"Featured product: {product.name}")

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully created {len(categories)} categories, "
                f"{len(products)} products, and {len(featured_products)} featured products"
            )
        )
