# Slider / NFT UI (React)

## Requirements

- Node.js (LTS recommended)
- npm

## Install

From the project folder:

```bash
npm install
```

## Run (development)

```bash
npm start
```

Then open `http://localhost:3000` in your browser.

## Build (production)

```bash
npm run build
```

The build output will be in the `build/` directory.

## Test

```bash
npm test
```

## Notes

- The UI fetches NFT names from `https://api.coingecko.com/api/v3/nfts/list` and uses the `name` field in cards.

## Docker (production)

Build image:

```bash
docker build -t my-slider-app .
```

Run container:

```bash
docker run --rm -p 8080:80 my-slider-app
```

Open `http://localhost:8080`.
