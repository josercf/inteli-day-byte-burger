#!/usr/bin/env bash
# Publica este repositório no GitHub Pages em https://josercf.github.io/inteli-day-byte-burger/
# Pré-requisitos: git e gh (GitHub CLI) instalados e logados (gh auth login).
set -e
cd "$(dirname "$0")"
REPO="josercf/inteli-day-byte-burger"

if ! gh repo view "$REPO" >/dev/null 2>&1; then
  gh repo create "$REPO" --public --description "Byte Burger · agentes de atendimento no n8n · Inteli Day 2026.2"
fi

git init -q -b main 2>/dev/null || true
git add -A
git commit -q -m "Byte Burger · Inteli Day 2026.2" || true
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$REPO.git"
git push -u origin main --force

# Liga o GitHub Pages na branch main, raiz
gh api -X POST "repos/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || \
gh api -X PUT "repos/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || true

echo
echo "Pronto. Em 1 a 2 minutos o site estará em: https://josercf.github.io/inteli-day-byte-burger/"
echo "Telão:   https://josercf.github.io/inteli-day-byte-burger/telao.html"
echo "Central: https://josercf.github.io/inteli-day-byte-burger/equipe.html"
