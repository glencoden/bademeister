#!/bin/sh
# Links every skill in this repo into the user skills directory, and removes links to skills that no longer exist here.
repo_skills="$(cd "$(dirname "$0")/.." && pwd)/skills"
user_skills="$HOME/.claude/skills"
mkdir -p "$user_skills"

for link in "$user_skills"/*; do
  [ -L "$link" ] && [ ! -e "$link" ] && case "$(readlink "$link")" in
    "$repo_skills"/*) rm "$link" && echo "removed $(basename "$link")" ;;
  esac
done

for skill in "$repo_skills"/*/; do
  name="$(basename "$skill")"
  link="$user_skills/$name"
  if [ -e "$link" ] && [ ! -L "$link" ]; then
    echo "skipped $name: $link exists and is not a symlink" >&2
    continue
  fi
  ln -sfn "$repo_skills/$name" "$link"
done
