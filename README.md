# FOOT AI Pay

**Custom 3D-printed insoles from a phone scan — paid in USDC on Solana, from anywhere.**

Busan Blockchain Hackathon 2026 · Track: **Solana Venture**

- Live demo: https://footai-pay.vercel.app/pay (Solana **devnet**, test USDC — no real funds)
- Product site: https://myfootai.vercel.app

## Problem
FOOT AI makes custom insoles in Ulsan, Korea from two phone photos per foot. Most demand is overseas (US Ready $100 / Custom $250).
Cross-border card checkout costs ~2.9% + $0.30 plus 1–3% FX, settles in 2–7 days, and carries chargeback risk — a lot for a small hardware maker.

## Solution
FOOT AI Pay adds a **Solana Pay** checkout next to cards:
1. Customer picks Ready or Custom footbed.
2. Checkout creates a Solana Pay transfer request (USDC SPL token) with a **unique reference key** per order. Any Solana Pay wallet can scan the QR.
3. The page watches the reference on-chain, **verifies the exact USDC amount reached the merchant**, and shows a receipt.
4. The order ID is written as an on-chain **memo**, so the receipt is publicly verifiable (customer, customs, print lab).
5. A merchant ledger lists paid orders straight from the merchant token account.

Measured on devnet: ~2 s from signing to confirmed, 0.000005 SOL network fee.

## How it works
| Piece | File |
|---|---|
| Checkout UI | `pay/index.html` |
| Solana logic (Solana Pay URL, transferChecked + reference + memo, verification, ledger) | `scripts/src/pay.js` → bundled to `pay/pay.bundle.js` |
| Devnet setup (merchant wallet, test-USDC mint, demo buyer) | `scripts/setup-devnet.mjs` |
| Product site (static) | `/`, `/en`, `/shop` |

Build: `cd scripts && npm i && npx esbuild src/pay.js --bundle --minify --format=iife --platform=browser --define:global=globalThis --outfile=../pay/pay.bundle.js`

The "demo wallet" is a throwaway devnet keypair holding test USDC so judges can try the flow without installing a wallet. Mainnet would use real USDC (`EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`) and the customer's own wallet.

## Roadmap
- Mainnet USDC + Phantom/Solflare wallet adapter
- Order receipt as compressed NFT (warranty, re-order, authenticity)
- Stablecoin payouts to overseas resellers and fitting partners

Team: James Kim (김형주), FOOT AI (pre-startup), Ulsan, Korea.
