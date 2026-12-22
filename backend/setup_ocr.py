"""Install LearnMate's pinned English and Tamil Tesseract models locally."""

import argparse
import gzip
import shutil
import subprocess
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory

LANGUAGES = ("eng", "tam")
PACKAGE_VERSION = "1.0.0"
DESTINATION = Path(__file__).with_name("tessdata")


def install_models(package_directory: Path) -> None:
    DESTINATION.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=DESTINATION) as temporary:
        staged = Path(temporary)
        for language in LANGUAGES:
            package = package_directory / f"tesseract.js-data-{language}-{PACKAGE_VERSION}.tgz"
            member = f"package/4.0.0_best_int/{language}.traineddata.gz"
            with tarfile.open(package, mode="r:gz") as archive:
                source = archive.extractfile(member)
                if source is None:
                    raise ValueError(f"Missing OCR model for {language}.")
                with source, gzip.GzipFile(fileobj=source) as compressed:
                    with (staged / f"{language}.traineddata").open("wb") as output:
                        shutil.copyfileobj(compressed, output)
        for language in LANGUAGES:
            filename = f"{language}.traineddata"
            (staged / filename).replace(DESTINATION / filename)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--package-directory", type=Path, help="Use pre-downloaded npm archives.")
    args = parser.parse_args()

    if args.package_directory is not None:
        install_models(args.package_directory)
    else:
        npm = shutil.which("npm.cmd") or shutil.which("npm")
        if npm is None:
            parser.error("npm is required to download the OCR models.")
        with TemporaryDirectory() as temporary:
            subprocess.run(
                [
                    npm, "pack", "--ignore-scripts", "--pack-destination", temporary,
                    *(f"@tesseract.js-data/{language}@{PACKAGE_VERSION}" for language in LANGUAGES),
                ],
                check=True,
            )
            install_models(Path(temporary))

    print("English and Tamil OCR models are ready.")


if __name__ == "__main__":
    main()
