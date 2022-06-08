#!/usr/bin/env python3
"""Rebuild linear history: Feb 2021 stack, original authors/dates/messages."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FINAL = "/tmp/cinema-final"
WORK = "/tmp/cinema-rehist-work"


def run(cmd, check=True, **kwargs):
    return subprocess.run(cmd, cwd=REPO, check=check, **kwargs)


def git_out(*args: str) -> str:
    return subprocess.check_output(["git", *args], cwd=REPO, text=True).strip()


def commit_rows():
    rows = []
    for line in git_out("log", "backup-before-rehist", "--reverse", "--format=%H|%an|%ae|%aI|%s").splitlines():
        h, an, ae, ad, subj = line.split("|", 4)
        rows.append({"hash": h, "an": an, "ae": ae, "ad": ad, "subj": subj})
    return rows


def old_files(commit: str) -> set[str]:
    return set(git_out("ls-tree", "-r", "--name-only", commit).splitlines())


def copy_final(dst: str) -> None:
    if os.path.isdir(dst):
        shutil.rmtree(dst)
    shutil.copytree(
        FINAL,
        dst,
        ignore=shutil.ignore_patterns("node_modules", ".git", ".next"),
    )


def remove_path(root: str, rel: str) -> None:
    p = os.path.join(root, rel)
    if os.path.isfile(p):
        os.remove(p)
    elif os.path.isdir(p):
        shutil.rmtree(p)


def package_init() -> dict:
    return {
        "name": "cinema-scope",
        "version": "0.1.0",
        "private": True,
        "scripts": {
            "dev": "next dev",
            "build": "next build",
            "start": "next start",
            "lint": "eslint . --ext .js,.jsx",
        },
        "dependencies": {
            "next": "10.0.8",
            "react": "17.0.1",
            "react-dom": "17.0.1",
        },
        "devDependencies": {
            "eslint": "7.32.0",
            "eslint-plugin-react": "7.22.0",
            "eslint-plugin-react-hooks": "4.2.0",
        },
    }


def package_chakra_only() -> dict:
    with open(os.path.join(FINAL, "package.json"), encoding="utf-8") as f:
        pkg = json.load(f)
    keep = (
        "next",
        "react",
        "react-dom",
        "@chakra-ui/react",
        "@emotion/cache",
        "@emotion/react",
        "@emotion/styled",
        "framer-motion",
    )
    pkg["dependencies"] = {k: v for k, v in pkg["dependencies"].items() if k in keep}
    pkg.pop("engines", None)
    pkg["scripts"] = {
        "dev": "next dev",
        "build": "next build",
        "start": "next start",
        "lint": "eslint . --ext .js,.jsx",
    }
    pkg.pop("devDependencies", None)
    pkg["devDependencies"] = {
        "eslint": "7.32.0",
        "eslint-plugin-react": "7.22.0",
        "eslint-plugin-react-hooks": "4.2.0",
    }
    return pkg


def write_json(path: str, obj: dict) -> None:
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=2)
        f.write("\n")


def snapshot_for_commit(idx: int, meta: dict, old: set[str], work: str) -> None:
    copy_final(work)

    if idx == 1:
        for rel in (
            ".gitignore",
            "README.md",
            "jsconfig.json",
            "next.config.js",
            "package.json",
            "pages",
            ".eslintrc.json",
            ".nvmrc",
            "public",
            "src",
            "package-lock.json",
        ):
            remove_path(work, rel)
        os.makedirs(os.path.join(work, "pages"), exist_ok=True)
        shutil.copy2(os.path.join(FINAL, ".gitignore"), os.path.join(work, ".gitignore"))
        shutil.copy2(os.path.join(FINAL, "jsconfig.json"), os.path.join(work, "jsconfig.json"))
        shutil.copy2(os.path.join(FINAL, "next.config.js"), os.path.join(work, "next.config.js"))
        write_json(os.path.join(work, "package.json"), package_init())
        with open(os.path.join(work, "README.md"), "w", encoding="utf-8") as f:
            f.write("# CinemaScope\n\nBootstrapped with create-next-app (Next.js 10).\n")
        with open(os.path.join(work, "pages/_app.js"), "w", encoding="utf-8") as f:
            f.write(
                "export default function App({ Component, pageProps }) {\n"
                "  return <Component {...pageProps} />\n"
                "}\n"
            )
        with open(os.path.join(work, "pages/index.js"), "w", encoding="utf-8") as f:
            f.write("export default function Home() {\n  return <h1>CinemaScope</h1>\n}\n")
        return

    if idx == 2:
        for drop in (
            "src/views",
            "src/features",
            "src/services",
            "src/lib",
            "src/hooks",
            "pages/movie",
            "pages/favorites",
            "pages/auth",
            "package-lock.json",
            ".eslintrc.json",
            ".nvmrc",
            ".prettierrc.json",
            ".prettierignore",
        ):
            remove_path(work, drop)
        write_json(os.path.join(work, "package.json"), package_chakra_only())
        os.makedirs(os.path.join(work, "src/components/ui"), exist_ok=True)
        shutil.copy2(
            os.path.join(FINAL, "src/components/ui/Providers.jsx"),
            os.path.join(work, "src/components/ui/Providers.jsx"),
        )
        with open(os.path.join(work, "pages/_app.js"), "w", encoding="utf-8") as f:
            f.write(
                "import { Providers } from '@/components/ui/Providers'\n\n"
                "export default function App({ Component, pageProps }) {\n"
                "  return (\n"
                "    <Providers>\n"
                "      <Component {...pageProps} />\n"
                "    </Providers>\n"
                "  )\n"
                "}\n"
            )
        with open(os.path.join(work, "pages/index.js"), "w", encoding="utf-8") as f:
            f.write('export default function Home() {\n  return <h1>Search Movies</h1>\n}\n')
        return

    # Feature gating by original tree
    if not any("Home" in f for f in old):
        remove_path(work, "src/views/home")
    if not any("movie" in f for f in old):
        remove_path(work, "pages/movie")
        remove_path(work, "src/views/movie")
    if not any("favorites" in f.lower() for f in old):
        remove_path(work, "pages/favorites.js")
        remove_path(work, "src/views/favorites")
        remove_path(work, "src/features/favorites")
    if not any("auth" in f for f in old):
        remove_path(work, "pages/auth")
        remove_path(work, "src/features/auth")
        remove_path(work, "src/lib/firebase.js")
    if not any("Header" in f for f in old):
        remove_path(work, "src/components/ui/Header.jsx")
    if not any("omdb" in f for f in old):
        remove_path(work, "src/services/omdb.js")
    if not any("useHydrated" in f for f in old):
        remove_path(work, "src/hooks/useHydrated.js")
    if not any("FavoritesService" in f for f in old):
        p = os.path.join(work, "src/features/favorites/FavoritesService.js")
        if os.path.isfile(p):
            os.remove(p)

    if idx < 15:
        for p in (".prettierrc.json", ".prettierignore", ".nvmrc"):
            remove_path(work, p)

    old_pkg = git_out("show", f"{meta['hash']}:package.json")
    if "firebase" not in old_pkg:
        remove_path(work, "src/lib/firebase.js")
    if "node-fetch" not in old_pkg and idx < 15:
        # keep final package from commit 11+ when firebase added
        if "@chakra-ui" in old_pkg and idx >= 3:
            write_json(os.path.join(work, "package.json"), package_chakra_only())
        if "firebase" in old_pkg:
            with open(os.path.join(FINAL, "package.json"), encoding="utf-8") as f:
                pkg = json.load(f)
            pkg.pop("engines", None)
            write_json(os.path.join(work, "package.json"), pkg)
    elif idx == 15:
        with open(os.path.join(FINAL, "package.json"), encoding="utf-8") as f:
            pkg = json.load(f)
        write_json(os.path.join(work, "package.json"), pkg)
        shutil.copy2(os.path.join(FINAL, "package-lock.json"), os.path.join(work, "package-lock.json"))

    # Small content nudge for commit 5 (HTTP response check)
    if meta["subj"].startswith("feat(movie): add HTTP"):
        movie_page = os.path.join(work, "pages/movie/[id].js")
        if os.path.isfile(movie_page):
            text = open(movie_page, encoding="utf-8").read()
            if "response.ok" not in text:
                text = text.replace(
                    "const response = await fetch(url)",
                    "const response = await fetch(url)\n  if (!response.ok) throw new Error(`OMDb request failed: ${response.status}`)",
                )
                with open(movie_page, "w", encoding="utf-8") as f:
                    f.write(text)


def install_tree(work: str) -> None:
    run(["git", "rm", "-rf", "."], check=False)
    for name in os.listdir(work):
        src = os.path.join(work, name)
        dst = os.path.join(REPO, name)
        if os.path.isdir(src):
            if os.path.exists(dst):
                shutil.rmtree(dst)
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)
    run(["git", "add", "-A"])


def main() -> int:
    if not os.path.isdir(FINAL):
        print("missing", FINAL, file=sys.stderr)
        return 1

    rows = commit_rows()
    run(["git", "checkout", "backup-before-rehist"], check=True)
    run(["git", "branch", "-D", "main-rehist"], check=False)
    run(["git", "checkout", "--orphan", "main-rehist"])
    run(["git", "rm", "-rf", "."], check=False)

    for idx, meta in enumerate(rows, start=1):
        work = os.path.join(WORK, f"{idx:02d}")
        snapshot_for_commit(idx, meta, old_files(meta["hash"]), work)
        install_tree(work)

        env = os.environ.copy()
        env["GIT_AUTHOR_NAME"] = meta["an"]
        env["GIT_AUTHOR_EMAIL"] = meta["ae"]
        env["GIT_AUTHOR_DATE"] = meta["ad"]
        env["GIT_COMMITTER_NAME"] = meta["an"]
        env["GIT_COMMITTER_EMAIL"] = meta["ae"]
        env["GIT_COMMITTER_DATE"] = meta["ad"]

        staged = subprocess.run(["git", "diff", "--cached", "--quiet"], cwd=REPO)
        cmd = ["git", "commit", "-m", meta["subj"]]
        if staged.returncode == 0:
            cmd.append("--allow-empty")
        subprocess.run(cmd, cwd=REPO, env=env, check=True)
        print(f"{idx:02d}/15", git_out("rev-parse", "--short", "HEAD"), meta["subj"][:56])

    run(["git", "branch", "-M", "main"])
    print("History rebuilt on branch main")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())