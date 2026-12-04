"""Collect US retailer-advertised prices for the Aerie, Gap and Old Navy panel."""
import argparse
import concurrent.futures
import datetime
import json
import pathlib
import random
import re
import urllib.request
from collections import Counter
from urllib.parse import urlsplit

DATA = pathlib.Path(__file__).parent / 'dist/data.js'
PREFIX = 'const products = '
AE = 'https://www.ae.com/us/en'
CATEGORIES = ['bras/cat4840012', 'featured/bestsellers/cat3140015', 'pajamas/cat6460089',
              'tops/cat4130031', 'bottoms/leggings-yoga-pants/cat4980018',
              'tops/sweatshirts-hoodies/cat7030169', 'tops/sweaters-cardigans/cat5090139',
              'bottoms/joggers-sweatpants/cat5270002', 'clothing/loungewear/cat3090002']
HOSTS = {'Gap':'www.gap.com', 'Old Navy':'oldnavy.gap.com'}


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0'}), timeout=25) as r:
        return r.read().decode('utf-8')


def aerie(url):
    page = fetch(url)
    for body in re.findall(r'<script[^>]*type="fastboot/shoebox"[^>]*>(.*?)</script>', page, re.S):
        document = json.loads(body)
        if not isinstance(document, dict): continue
        for obj in document.get('included', []):
            a = obj.get('attributes', {})
            if a.get('hasInventory') is False or a.get('isSellable') is False: continue
            if obj.get('type') != 'product' or a.get('brand') != 'Aerie' or a.get('isSoldOut') or a.get('isComingSoon'):
                continue
            listed = a.get('listPrice')
            selling = a.get('salePrice') or listed
            if not selling or selling <= 0 or not a.get('url'): continue
            color = next((c['name'] for c in a.get('colorSwatches', []) if c['id']==obj['id']), '')
            yield dict(store='Aerie', name=a['displayName'], variant=f"{color} · {obj['id']} · before size selection",
                       url=AE+a['url'], focusKey=obj['id'], focusSource=url), selling, listed


def gap(store, url, target):
    page = fetch(url)
    title = re.search(r'<title>(.*?)</title>', page)
    if not title: return
    import html
    name = html.unescape(title[1].split(' | ')[0])
    for body in re.findall(r'<script[^>]*>(.*?)</script>', page, re.S):
        if not body.startswith('self.__next_f.push('): continue
        payload = json.loads(body[19:-1])[1]
        if not isinstance(payload,str): continue
        candidates = []
        for m in re.finditer(r'\{"sku_id":"(\d+)"', payload):
            key = m[1]
            if not (key==target or (len(target)==9 and key.startswith(target))): continue
            sku = json.JSONDecoder().raw_decode(payload,m.start())[0]
            price = sku.get('price') or {}
            if not sku.get('isInstock') or price.get('currency')!='USD' or not price.get('effective_price',0)>0: continue
            candidates.append((sku,price))
        if candidates:
            sku,price = next(((s,p) for s,p in candidates if s.get('description')=='M'),candidates[0])
            key = sku['sku_id']
            link = 'https://'+HOSTS[store]+'/browse/product.do?pid='+key
            yield dict(store=store,name=name,variant=f"{sku['description']} · SKU {key}",url=link,
                       focusKey=key,focusSource=url), price['effective_price'],(price.get('price_details') or {}).get('regular_price')
            return


def collect(job):
    store,url,target = job
    try:
        records=list(aerie(url) if store=='Aerie' else gap(store,url,target))
        if target and store=='Aerie':
            records=[entry for entry in records if entry[0]['focusKey']==target]
        return url,records
    except (ValueError, OSError, KeyError, TypeError) as exc:
        print(store, url, type(exc).__name__,flush=True)
        return url,[]


def shopify_watch(item):
    """Verify an exact saved Shopify variant tagged for daily follow-up."""
    try:
        base, variant_id = item['url'].split('?variant=', 1)
        origin = urlsplit(base)
        currency = json.loads(fetch(f'{origin.scheme}://{origin.netloc}/cart.js')).get('currency')
        if currency != 'USD':
            raise ValueError('USD storefront unavailable')
        product = json.loads(fetch(base + '.js'))
        variant = next(v for v in product['variants']
                       if str(v['id']) == variant_id and v.get('available'))
        price = variant.get('price')
        if not isinstance(price, int) or price <= 0:
            raise ValueError('Unexpected price')
        reference = variant.get('compare_at_price')
        return item, price / 100, reference / 100 if reference else None, base + '.js'
    except (ValueError, OSError, KeyError, TypeError, StopIteration) as exc:
        print('Daily', item['store'], item['name'], type(exc).__name__, flush=True)
        return item, None, None, None


def promote_daily_matches(items):
    """Retain exact identifiers and the lead that qualified a variant for daily checks."""
    promoted = 0
    for item in items:
        reasons = []
        for previous, current in zip(item.get('history', []), item.get('history', [])[1:]):
            old_price, price = previous.get('price'), current.get('price')
            old_reference, reference = previous.get('reference'), current.get('reference')
            if not all(isinstance(value, (int, float)) for value in (old_price, price)):
                continue
            if (isinstance(old_reference, (int, float)) and old_reference > 0
                    and isinstance(reference, (int, float)) and reference > old_reference
                    and price >= old_price):
                reasons.append('advertised regular/list price rose while selling price stayed flat or rose')
            elif isinstance(reference, (int, float)) and reference > price > old_price:
                reasons.append('selling price rose while the exact variant remained advertised below its reference price')
        identifier = item.get('variantId') or item.get('focusKey')
        if not reasons or not identifier:
            continue
        if not item.get('dailyCheckReason'):
            promoted += 1
        item['dailyCheckIdentifier'] = str(identifier)
        item['dailyCheckReason'] = reasons[-1]
    return promoted


def run(seed):
    items=json.loads(DATA.read_text().removeprefix(PREFIX).rstrip(';\n'))
    promoted = promote_daily_matches(items)
    existing={}
    for row in items:
        if row['store'] in [*HOSTS,'Aerie']:
            key=row.get('focusKey') or re.split(r'pid=|/',row['url'])[-1]
            existing[row['store'],key]=row
    jobs=[('Aerie',AE+'/c/aerie/'+cat,None) for cat in CATEGORIES]
    today=datetime.datetime.now(datetime.timezone.utc).date().isoformat()
    existing_due={k:r for k,r in existing.items() if not any(o['date'][:10]==today for o in r['history'])}
    jobs.extend((store,row['url'],key) for (store,key),row in existing_due.items() if store=='Aerie')
    jobs.extend((store,row.get('focusSource',row['url']),key) for (store,key),row in existing_due.items() if store in HOSTS)
    if seed:
        for store,host in HOSTS.items():
            urls=re.findall(r'<loc>(https://[^<]+pid=\d{9})</loc>',fetch('https://'+host+'/native-product-sitemap.xml'))
            random.Random(20261203).shuffle(urls)
            styles={key[:6] for brand,key in existing if brand==store}
            for url in urls:
                key=url.split('pid=')[-1]
                if key[:6] in styles: continue
                styles.add(key[:6]);jobs.append((store,url,key))
                if len(styles)>=110: break
    counts=Counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        for url,records in pool.map(collect,jobs):
            for product,price,reference in records:
                key=(product['store'],product['focusKey'])
                row=existing.get(key)
                if row is None:
                    if not seed: continue
                    row=dict(product,history=[]);items.append(row);existing[key]=row
                if any(o['date'][:10]==today for o in row['history']): continue
                row.update(focusKey=key[1],focusSource=url)
                row['history'].append(dict(date=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
                    price=price,reference=reference,source=url))
                counts[key[0]]+=1
        daily = [row for row in items
                 if row.get('dailyCheckReason') and '?variant=' in row.get('url', '')
                 and not any(o['date'][:10] == today for o in row.get('history', []))]
        for row, price, reference, source in pool.map(shopify_watch, daily):
            if price is None:
                continue
            row['history'].append(dict(date=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
                                       price=price, reference=reference, source=source))
            counts[row['store']] += 1
    # Today's new comparisons should join the daily panel immediately, not one run later.
    promoted += promote_daily_matches(items)
    if counts or promoted:
        temp=DATA.with_suffix('.focus.tmp')
        temp.write_text(PREFIX+json.dumps(items,separators=(',',':'),ensure_ascii=False)+';\n')
        temp.replace(DATA)
    print('Observations:',dict(counts),'New daily matches:',promoted,flush=True)


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--seed',action='store_true')
    run(parser.parse_args().seed)
