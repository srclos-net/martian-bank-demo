#!/bin/sh
# Seeds a demo customer with a checking and a savings account so every
# environment (local or Shipyard) starts with something to click through.
# Idempotent: re-running leaves an existing customer and accounts alone.
set -u

BASE="${BASE_URL:-http://nginx:8080}"
NAME="${SEED_NAME:-Avery Lin}"
EMAIL="${SEED_EMAIL:-avery.lin@martianbank.test}"
PASSWORD="${SEED_PASSWORD:-MartianDemo@2026}"

echo "Waiting for $BASE ..."
i=0
until curl -fs -o /dev/null -X POST "$BASE/api/accountallaccounts" -F "email_id=$EMAIL"; do
  i=$((i + 1))
  if [ "$i" -gt 90 ]; then echo "gave up waiting for $BASE"; exit 1; fi
  sleep 5
done

code=$(curl -s -o /tmp/register.json -w '%{http_code}' -X POST "$BASE/api/users" \
  -H 'Content-Type: application/json' \
  -d "{\"name\":\"$NAME\",\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
echo "register $EMAIL -> $code"

existing=$(curl -fs -X POST "$BASE/api/accountallaccounts" -F "email_id=$EMAIL")
for type in Checking Savings; do
  if echo "$existing" | grep -q "\"account_type\": *\"$type\""; then
    echo "$type account already exists"
    continue
  fi
  curl -fs -o /dev/null -X POST "$BASE/api/accountcreate" \
    -F "email_id=$EMAIL" -F "account_type=$type" -F "address=221 Olympus Mons Way" \
    -F "govt_id_number=000-00-0000" -F "government_id_type=Passport" -F "name=$NAME" \
    && echo "created $type account"
done

curl -fs -X POST "$BASE/api/accountallaccounts" -F "email_id=$EMAIL"
echo
echo "seed complete"
