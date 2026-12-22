"""Met à jour video-of-week.json avec la dernière vidéo de la chaîne.

YouTube renvoie souvent une page d'erreur à la place du flux RSS : on essaie
donc plusieurs fois, sur deux adresses équivalentes. Si rien ne passe, la
prochaine exécution planifiée réessaie ; le job n'échoue que si la vidéo
affichée date de plus de 8 jours.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone

CHANNEL = os.environ["CHANNEL_ID"]
FORCE = os.environ.get("FORCE") == "true"
FILE = "video-of-week.json"
FEED = "https://www.youtube.com/feeds/videos.xml?"
URLS = [f"{FEED}channel_id={CHANNEL}", f"{FEED}playlist_id=UU{CHANNEL[2:]}"]
WAITS = [0, 10, 30, 60, 120, 180]
NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def latest(url):
    with urllib.request.urlopen(url, timeout=20) as r:
        root = ET.fromstring(r.read())
    entry = root.find("atom:entry", NS)
    if entry is None:
        raise ValueError("flux sans vidéo")
    return entry.find("yt:videoId", NS).text, entry.find("atom:title", NS).text


now = datetime.now(timezone.utc)
with open(FILE, encoding="utf-8") as f:
    current = json.load(f)
updated = datetime.fromisoformat(current["updatedAt"])
monday = (now - timedelta(days=now.weekday())).replace(hour=0, minute=0, second=0, microsecond=0)
if updated >= monday and not FORCE:
    sys.exit(print("Déjà à jour cette semaine."))

for n, wait in enumerate(WAITS, 1):
    time.sleep(wait)
    for url in URLS:
        try:
            video_id, title = latest(url)
        except (urllib.error.URLError, TimeoutError, ET.ParseError, ValueError) as e:
            print(f"Essai {n} : {url.split('?')[1]} -> {type(e).__name__}: {e}", flush=True)
            continue
        with open(FILE, "w", encoding="utf-8") as f:
            json.dump({"videoId": video_id, "title": title, "updatedAt": now.isoformat()}, f, indent=2, ensure_ascii=False)
            f.write("\n")
        sys.exit(print(f"Essai {n} : {title} ({video_id})"))

if now - updated > timedelta(days=8):
    sys.exit(f"::error::YouTube ne répond pas, la vidéo affichée date du {updated:%d/%m/%Y}.")
print("::warning::YouTube ne répond pas, nouvel essai à la prochaine exécution.")
