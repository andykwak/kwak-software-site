# Downloads served from kwaksoftware.ca

The Microsoft Store lists ReKarver as an MSI app by a download address, and
Partner Center refuses an address that redirects. GitHub release downloads
redirect to GitHub's file storage, so the installer the Store installs is kept
here too, served by GitHub Pages straight from kwaksoftware.ca:

    https://kwaksoftware.ca/downloads/rekarver/ReKarver-<version>.msi

Each version is a new file with the version in its name, and a file is never
replaced: the Store's rules (policy 10.2.9) say the file behind a submitted
address must not change. Add the new version's file for each Store update,
and point Partner Center's package URL at it. It must be the same signed
installer as the GitHub release (compare SHA-256). Old versions can be
deleted once the Store has moved to the new one.

| File | SHA-256 |
|---|---|
| `rekarver/ReKarver-1.1.0.msi` | `a680adf0acf8c95aa7c63a93092832e2608668fa52c345d68217e60b3c4456d4` |
