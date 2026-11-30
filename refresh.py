"""Append a verified US Shopify variant observation once per UTC day."""
import concurrent.futures
import datetime
import json
import pathlib
import urllib.request

path = pathlib.Path(__file__).parent / "dist/data.js"
prefix = "const products = "
products = json.loads(path.read_text().removeprefix(prefix).rstrip(";\n"))
checked_at = datetime.datetime.now(datetime.timezone.utc)
now = checked_at.isoformat(timespec="seconds")
# A baseline collected in the morning must not suppress the 18:00 UTC check.
check_hour = 18 if checked_at.hour >= 18 else 0
window_start = checked_at.replace(hour=check_hour, minute=0, second=0, microsecond=0)

def already_checked(entry):
    observed = datetime.datetime.fromisoformat(entry["date"].replace("Z", "+00:00"))
    if observed.tzinfo is None:
        observed = observed.replace(tzinfo=datetime.timezone.utc)
    return window_start <= observed <= checked_at

def observe(item):
    history = item.setdefault("history", [])
    if any(already_checked(entry) for entry in history):
        return
    if item.get("sku") and item["store"] == "Garnet Hill":
        try:
            with urllib.request.urlopen(item["source"], timeout=25) as response:
                variants = json.load(response)["productsDetails"][0]["pageProduct"]["entitledItems"]
            variant = next(v for v in variants if v["mfPartNumber"] == item["sku"] and v["buyable"] and v["published"] and v["itemAvailableInventory"] > 0)
            price = float(variant["promoPrice"])
            if price > 0:
                history.append(dict(date=now, price=price, reference=variant["listPrice"], source=item["source"]))
        except Exception as error:
            print(item["name"], type(error).__name__)
        return
    if "?variant=" not in item["url"]:
        print("Verify on retailer page:", item["name"])
        return
    url, variant = item["url"].split("?variant=")
    try:
        request = urllib.request.Request(url + ".js", headers={"User-Agent":"Mozilla/5.0","Accept":"application/json"})
        with urllib.request.urlopen(request, timeout=25) as response:
            product = json.load(response)
        match = next(v for v in product["variants"] if str(v["id"]) == variant and v["available"])
        price = match["price"]
        if not isinstance(price, int) or price <= 0:
            raise ValueError("Unexpected price")
        reference = match.get("compare_at_price")
        history.append(dict(date=now, price=price/100, reference=reference/100 if reference else None, source=url+".js"))
    except Exception as error:
        print(item["name"], type(error).__name__)

with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    list(pool.map(observe, products))
temporary = path.with_suffix(".tmp")
temporary.write_text(prefix + json.dumps(products, indent=2) + ";\n")
temporary.replace(path)
