#!/bin/bash

# Script to trigger account creation directly on SPanel Cloud Panel
SPANEL_URL="https://cloud-02951c.managed-vps.net/spanel/api.php"
TOKEN="e5ece82f0d99d79f3fa6d8ebbaf4b165caf6e158"

echo "=== Triggering SPanel Account Creation for 10 Accounts ==="

create_account() {
  local name="$1"
  local email="$2"
  local phone="$3"
  local username="$4"
  local password="$5"
  local package="$6"

  echo ""
  echo "--> Provisioning: $name ($email)"
  echo "    User: $username | Package: $package"

  curl -k -s -X POST "$SPANEL_URL" \
    -H "Content-Type: application/x-www-form-urlencoded" \
    --data-urlencode "token=$TOKEN" \
    --data-urlencode "action=accounts/wwwacct" \
    --data-urlencode "username=$username" \
    --data-urlencode "password=$password" \
    --data-urlencode "package=$package" \
    --data-urlencode "quota=10240" \
    --data-urlencode "inodes=10000" \
    --data-urlencode "emails=0" \
    --data-urlencode "databases=0" \
    --data-urlencode "permissions[email]=all" \
    --data-urlencode "permissions[domain][]=domains" \
    --data-urlencode "permissions[domain][]=redirects"

  echo ""
  sleep 1
}

create_account "USHA Kavarthapu" "antarmukhanandaswami@gmail.com" "8324072840" "antarmuk" "jjjfb0tnRDA9!" "WordPressTurboPlan4Year"
create_account "Poreddy Adilakshmi" "lakshmijanardhan929@gmail.com" "9703812717" "lakshmij" "kqyjwusxN2DA!" "WordPressTurboPlan4Year"
create_account "Alekha Rao Devisetty" "klaaracreativeworks@gmail.com" "4379616199" "klaaracr" "39kv85mmCXOE!" "WordPressTurbolitePlan1Year"
create_account "A Bala Santhoshi" "amujurusanthoshi@gmail.com" "7702186910" "amujurus" "qnlptglrU0GO!" "WordPressTurbolitePlan1Year"
create_account "uskala sayavva" "ushkalasayavva@gmail.com" "9533464199" "ushkalas" "iejsq15mV3Z9!" "WordPressTurboPlan4Year"
create_account "pchandrasekhar" "pthsekhar@gmail.com" "7286854008" "pthsekha" "du5rxm45D0AP!" "WordPressTurbolitePlan1Year"
create_account "P SURYANARAYANA" "suryapalli999@gmail.com" "8374948866" "suryapal" "fgqk5r6fZ7JG!" "WordPressTurbolitePlan1Year"
create_account "VVMohan kumar" "vmkastronumerology@gmail.com" "9182714675" "vmkastro" "li9mo6ga96DZ!" "WordPressTurbolitePlan1Year"
create_account "Rama devi" "windecwindowtreatment@gmail.com" "9966169167" "windecwi" "x5tc2txbUEM8!" "WordPressTurbolitePlan1Year"
create_account "N B Solmon" "billysolmon967@gmail.com" "7842667515" "billysol" "l4befhhhQPMF!" "WordPressTurboPlan4Year"

echo "=== All 10 SPanel API requests executed! ==="
