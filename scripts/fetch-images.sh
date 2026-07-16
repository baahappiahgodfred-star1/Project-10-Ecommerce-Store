#!/bin/bash
# Downloads one product photo per catalog item via DuckDuckGo image search.
# Usage: bash scripts/fetch-images.sh   (writes to images/products/<slug>.jpg)

cd "$(dirname "$0")/.." || exit 1
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
OUT="images/products"
LOG="scripts/fetch.log"
: > "$LOG"

PRODUCTS='
super-care-kit|Care Free Curl texturizer kit
dark-lovely-kit|Dark and Lovely relaxer kit box
dark-lovely-shampoo|Dark and Lovely 3 in 1 shampoo
soft-beautiful-kit|Soft and Beautiful relaxer kit
ors-relaxer-normal|ORS Olive Oil professional creme relaxer normal
ors-relaxer-extra|ORS Olive Oil creme relaxer extra strength
dr-miracle-relaxer|Dr Miracles no lye relaxer kit
just-for-me-softener|Just For Me texture softener kids
pcj-relaxer|PCJ Pretty N Silky creme relaxer
sb-botanicals-texturizer|Soft and Beautiful Botanicals texturizer sensitive scalp
sb-botanicals-relaxer|Soft and Beautiful Botanicals no lye relaxer
bb-relaxer-fine|Beautiful Beginnings scalp care relaxer fine hair
bb-relaxer-coarse|Beautiful Beginnings relaxer normal coarse hair
con-argan-kit|Creme of Nature Argan Oil relaxer kit
optimum-relaxer-kit|Optimum Care relaxer kit
ors-sheen-spray|ORS Olive Oil nourishing sheen spray
ors-wrap-mousse|ORS Olive Oil wrap set mousse
ors-conditioner|ORS Olive Oil replenishing conditioner
ors-aloe-shampoo|ORS Olive Oil creamy aloe shampoo
ors-hair-lotion|ORS Olive Oil moisturizing hair lotion
ors-cream-hair-dress|ORS fortified cream hair dress castor oil
ors-pro-hair-lotion|ORS Olive Oil professional hair lotion liter
lusters-pink-relaxer|Lusters Pink Smooth Touch relaxer
lusters-pink-oil-moisturizer|Lusters Pink oil moisturizer hair lotion
lusters-pink-shining-jam|Lusters Pink shining jam hair gel
lusters-pink-revitalex|Lusters Pink Revitalex conditioner
lusters-pink-shampoo|Lusters Pink conditioning shampoo
bb-oil-moisturizer|Beautiful Beginnings oil moisturizer lotion kids
bb-detangling-spray|Beautiful Beginnings anti dandruff detangling spray
bb-easy-shampoo|Beautiful Beginnings 2 in 1 shampoo
con-argan-treatment|Creme of Nature Argan Oil treatment
con-perfect-7|Creme of Nature Argan Oil Perfect 7 leave in
con-leave-in|Creme of Nature Argan Oil strength shine leave in conditioner
con-shampoo|Creme of Nature Argan Oil moisture shine shampoo
con-intensive-treatment|Creme of Nature intensive conditioning treatment
kids-org-shea-lotion|Africas Best Kids Organics shea butter hair lotion
kids-org-detangling|Africas Best Kids Organics detangling lotion
kids-org-shampoo|Africas Best Kids Organics shampoo
ap-shea-shampoo|African Pride Shea Butter Miracle detangling shampoo
ap-curl-milk|African Pride Shea Butter Miracle curling milk
ap-leave-in|African Pride Shea Butter Miracle leave in conditioner
ap-dream-kids|African Pride Dream Kids Olive Miracle detangler
ap-braid-spray|African Pride braid sheen spray
ap-coconut-bamboo|African Pride Moisture Miracle coconut leave in cream
sp-aloe-cream|Soft and Precious baby aloe vera cream
sp-shea-butter|Soft and Precious shea butter baby
sp-baby-powder|Soft and Precious baby powder
sheamoisture-masque|SheaMoisture raw shea butter deep treatment masque
jml-castor-oil|Jamaican Mango and Lime black castor oil
african-black-soap|raw African black soap bar
rosemary-mint-oil|rosemary mint scalp hair strengthening oil
rosemary-oil|natural rosemary essential oil bottle
vitamin-e-oil|vitamin E skin oil bottle
papaya-oil|papaya body oil bottle
coconut-body-oil|coconut body oil bottle cosmetic
pure-coconut-oil|pure coconut oil jar
argan-oil|argan oil hair bottle moroccan
garlic-oil|garlic hair oil bottle
palmers-coconut-shampoo|Palmers Coconut Oil Formula shampoo
palmers-coconut-conditioner|Palmers Coconut Oil Formula conditioner
cantu-leave-in|Cantu Shea Butter leave in conditioning repair cream
cantu-detangler|Cantu detangler spray
cantu-styling-gel|Cantu styling gel jar
cantu-argan-leave-in|Cantu Argan Oil leave in conditioning cream
cantu-coconut-curl-cream|Cantu coconut curling cream
'

fetch_one() {
  local slug="$1" query="$2"
  local dest="$OUT/$slug.jpg"
  [ -s "$dest" ] && { echo "SKIP $slug (exists)" >> "$LOG"; return 0; }
  local enc vqd
  enc=$(printf '%s' "$query" | sed 's/ /%20/g')
  vqd=$(curl -s -A "$UA" -m 20 "https://duckduckgo.com/?q=$enc&iax=images&ia=images" \
        | grep -o 'vqd="[0-9-]*"' | head -1 | tr -d '"' | cut -d= -f2)
  if [ -z "$vqd" ]; then echo "FAIL $slug (no vqd)" >> "$LOG"; return 1; fi
  local urls
  urls=$(curl -s -A "$UA" -H "Referer: https://duckduckgo.com/" -m 25 \
         "https://duckduckgo.com/i.js?l=us-en&o=json&q=$enc&vqd=$vqd" \
         | grep -o '"image":"[^"]*"' | cut -d'"' -f4 | head -8)
  local url
  for url in $urls; do
    curl -sL -A "$UA" -m 30 --max-filesize 8000000 "$url" -o "$dest.tmp" 2>/dev/null
    if [ -s "$dest.tmp" ]; then
      local mime size
      mime=$(file -b --mime-type "$dest.tmp" 2>/dev/null)
      size=$(wc -c < "$dest.tmp")
      if { [ "$mime" = "image/jpeg" ] || [ "$mime" = "image/png" ] || [ "$mime" = "image/webp" ]; } && [ "$size" -gt 8000 ]; then
        mv "$dest.tmp" "$dest"
        echo "OK   $slug <- $url ($size bytes, $mime)" >> "$LOG"
        return 0
      fi
    fi
    rm -f "$dest.tmp"
  done
  echo "FAIL $slug (no usable image)" >> "$LOG"
  return 1
}

while IFS='|' read -r slug query; do
  [ -z "$slug" ] && continue
  fetch_one "$slug" "$query"
  sleep 1
done <<< "$PRODUCTS"

echo "DONE $(grep -c '^OK' "$LOG") ok, $(grep -c '^FAIL' "$LOG") fail" >> "$LOG"
