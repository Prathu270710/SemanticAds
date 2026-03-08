import json
import os
import re
import glob
import csv

DATA_DIR = os.path.join(os.path.dirname(__file__), "data", "amazon_raw")
OUTPUT_PATH = os.path.join(os.path.dirname(__file__), "data", "products.json")

PLACEHOLDER_IMAGES = {
    "Electronics":       "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
    "Computers":         "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop",
    "Sports":            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop",
    "Kitchen":           "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop",
    "Clothing":          "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=300&fit=crop",
    "Toys":              "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    "Books & Reading":   "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop",
    "Photography":       "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop",
    "Gaming":            "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop",
    "Health & Wellness": "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&h=300&fit=crop",
    "Outdoors":          "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400&h=300&fit=crop",
    "Home":              "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop",
    "Fashion":           "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=300&fit=crop",
    "Beauty":            "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&h=300&fit=crop",
    "Watches":           "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop",
}

FILENAME_TO_CATEGORY = {
    "electronics":     "Electronics",
    "computer":        "Computers",
    "laptop":          "Computers",
    "sport":           "Sports",
    "fitness":         "Sports",
    "running":         "Sports",
    "yoga":            "Sports",
    "cardio":          "Sports",
    "cycling":         "Sports",
    "badminton":       "Sports",
    "cricket":         "Sports",
    "football":        "Sports",
    "strength":        "Sports",
    "kitchen":         "Kitchen",
    "home":            "Home",
    "furniture":       "Home",
    "bedroom":         "Home",
    "storage":         "Home",
    "lighting":        "Home",
    "clothing":        "Clothing",
    "fashion":         "Fashion",
    "shirts":          "Clothing",
    "jeans":           "Clothing",
    "shoes":           "Clothing",
    "mens":            "Clothing",
    "womens":          "Clothing",
    "kids":            "Clothing",
    "innerwear":       "Clothing",
    "toy":             "Toys",
    "book":            "Books & Reading",
    "kindle":          "Books & Reading",
    "textbook":        "Books & Reading",
    "camera":          "Photography",
    "video_game":      "Gaming",
    "gaming":          "Gaming",
    "pc game":         "Gaming",
    "health":          "Health & Wellness",
    "beauty":          "Beauty",
    "grooming":        "Beauty",
    "makeup":          "Beauty",
    "luxury beauty":   "Beauty",
    "watch":           "Watches",
    "outdoor":         "Outdoors",
    "camping":         "Outdoors",
    "garden":          "Outdoors",
    "bags":            "Outdoors",
    "luggage":         "Outdoors",
    "backpack":        "Outdoors",
    "rucksack":        "Outdoors",
    "travel":          "Outdoors",
    "television":      "Electronics",
    "headphone":       "Electronics",
    "speaker":         "Electronics",
    "audio":           "Electronics",
    "appliance":       "Kitchen",
    "refrigerator":    "Kitchen",
    "washing":         "Kitchen",
}

CTAS = ["Shop Now", "Buy Now", "View Deal", "Add to Cart", "View Details", "Check Price"]


def clean_text(text, max_len=500):
    if not text:
        return ""
    text = re.sub(r'<[^>]+>', '', str(text))
    text = re.sub(r'\s+', ' ', text).strip()
    return text[:max_len]


def guess_category(filename):
    name = os.path.basename(filename).lower()
    for keyword, category in FILENAME_TO_CATEGORY.items():
        if keyword in name:
            return category
    return "Electronics"


def parse_price(value):
    try:
        cleaned = re.sub(r'[^\d.]', '', str(value))
        price = float(cleaned)
        if 0 < price < 100000:
            return round(price, 2)
    except:
        pass
    return None


def parse_rating(value):
    try:
        rating = float(str(value).split()[0])
        if 1.0 <= rating <= 5.0:
            return round(rating, 1)
    except:
        pass
    return 4.2


def process_csv(filepath, max_per_file=80):
    category = guess_category(filepath)
    products = []
    count = 0

    try:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            reader = csv.DictReader(f)
            if not reader.fieldnames:
                return []

            for row in reader:
                if count >= max_per_file:
                    break

                row = {k.lower().strip(): v.strip() if v else "" for k, v in row.items()}

                # Title
                title = ""
                for key in ["product_name", "name", "title", "product title", "item_name", "product"]:
                    if key in row and row[key]:
                        title = clean_text(row[key])
                        break

                # Description
                description = ""
                for key in ["about_product", "description", "product_description", "about product", "details", "product_details"]:
                    if key in row and row[key]:
                        description = clean_text(row[key])
                        break
                if not description:
                    description = title

                if not title or len(title) < 5:
                    continue
                if not description or len(description) < 10:
                    continue

                # Price
                price = None
                for key in ["discounted_price", "actual_price", "price", "selling_price", "mrp"]:
                    if key in row and row[key]:
                        price = parse_price(row[key])
                        if price:
                            break
                if not price:
                    price = round(9.99 + (count * 13.7) % 490, 2)

                # Rating
                rating = 4.2
                for key in ["rating", "ratings", "avg_rating", "average_rating", "star_rating"]:
                    if key in row and row[key]:
                        rating = parse_rating(row[key])
                        break

                # Image
                image_url = PLACEHOLDER_IMAGES.get(category, PLACEHOLDER_IMAGES["Electronics"])
                for key in ["img_link", "image", "image_url", "image_link", "thumbnail"]:
                    if key in row and row[key] and row[key].startswith("http"):
                        image_url = row[key]
                        break

                # Brand
                brand = ""
                for key in ["brand", "brand_name", "manufacturer"]:
                    if key in row and row[key]:
                        brand = clean_text(row[key])[:40]
                        break
                if not brand:
                    brand = title.split()[0]

                products.append({
                    "id": f"KGL_{count:05d}",
                    "title": title[:120],
                    "description": description,
                    "category": category,
                    "price": price,
                    "rating": rating,
                    "image": image_url,
                    "brand": brand,
                    "cta": CTAS[count % len(CTAS)]
                })
                count += 1

    except Exception as e:
        print(f"  ⚠ Error: {e}")

    return products


def main():
    print("=" * 55)
    print("  SemanticAds — Kaggle CSV Processor")
    print("=" * 55)

    if not os.path.exists(DATA_DIR):
        print(f"\n  ⚠ Folder not found: {DATA_DIR}")
        return

    csv_files = glob.glob(os.path.join(DATA_DIR, "*.csv"))

    if not csv_files:
        print(f"\n  ⚠ No CSV files found in amazon_raw folder")
        return

    print(f"\n  Found {len(csv_files)} CSV files\n")

    all_products = []
    for i, csv_file in enumerate(csv_files):
        name = os.path.basename(csv_file)
        products = process_csv(csv_file, max_per_file=80)
        all_products.extend(products)
        print(f"  [{i+1}/{len(csv_files)}] {name} → {len(products)} products (total: {len(all_products)})")

    print(f"\n{'='*55}")
    print(f"  Total products: {len(all_products)}")

    if len(all_products) == 0:
        print("  ⚠ No products found.")
        return

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(all_products, f, indent=2, ensure_ascii=False)

    print(f"  ✅ Saved to products.json")

    for fname in ["faiss.index", "embeddings.npy"]:
        p = os.path.join(os.path.dirname(__file__), "data", fname)
        if os.path.exists(p):
            os.remove(p)
            print(f"  Deleted old cache: {fname}")

    print("\n✅ Done! Now run: python main.py")
    print("=" * 55)


if __name__ == "__main__":
    main()