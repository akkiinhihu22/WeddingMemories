import json
from pathlib import Path

ROOT = Path(__file__).parent

EVENTS = ["engagement", "haldi", "mehendi", "phere", "reception"]

PHOTO_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".m4v"}

gallery = {}

def get_files(folder, extensions):
    directory = ROOT / folder
    directory.mkdir(parents=True, exist_ok=True)

    return sorted(
        str(file.relative_to(ROOT)).replace("\\", "/")
        for file in directory.rglob("*")
        if file.is_file() and file.suffix.lower() in extensions
    )

for event in EVENTS:
    gallery[event] = {
        "photos": get_files(f"photos/{event}", PHOTO_EXTENSIONS),
        "videos": get_files(f"videos/{event}", VIDEO_EXTENSIONS)
    }

with open(ROOT / "media.json", "w", encoding="utf-8") as file:
    json.dump(gallery, file, indent=4)

print("\nWEDDING GALLERY UPDATED SUCCESSFULLY!")

for event, media in gallery.items():
    print(f"\n{event.upper()}")
    print("Photos:", len(media["photos"]))
    print("Videos:", len(media["videos"]))

print("\nAll event folders scanned successfully!")