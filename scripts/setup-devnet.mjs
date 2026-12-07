// One-time devnet setup: merchant wallet, demo buyer wallet, test USDC mint (6 decimals).
import { Connection, Keypair, LAMPORTS_PER_SOL, clusterApiUrl } from "@solana/web3.js";
import { createMint, getOrCreateAssociatedTokenAccount, mintTo } from "@solana/spl-token";
import fs from "node:fs";
const conn = new Connection(clusterApiUrl("devnet"), "confirmed");
const out = "./devnet.json";
const kp = (s) => Keypair.fromSecretKey(Uint8Array.from(s));
let st = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out)) : {};
const payer = st.payer ? kp(st.payer) : Keypair.generate();
const merchant = st.merchant ? kp(st.merchant) : Keypair.generate();
const buyer = st.buyer ? kp(st.buyer) : Keypair.generate();
st = { ...st, payer: [...payer.secretKey], merchant: [...merchant.secretKey], buyer: [...buyer.secretKey] };
fs.writeFileSync(out, JSON.stringify(st));
// Payer is funded from the Solana devnet faucet (human request). Payer then funds the demo buyer.
const { SystemProgram, Transaction, sendAndConfirmTransaction } = await import("@solana/web3.js");
async function fund(k, sol) {
  const bal = await conn.getBalance(k.publicKey);
  if (bal >= sol * LAMPORTS_PER_SOL * 0.5) return bal;
  const tx = new Transaction().add(SystemProgram.transfer({ fromPubkey: payer.publicKey, toPubkey: k.publicKey, lamports: sol * LAMPORTS_PER_SOL }));
  await sendAndConfirmTransaction(conn, tx, [payer]);
  return conn.getBalance(k.publicKey);
}
console.log("payer", payer.publicKey.toBase58(), await conn.getBalance(payer.publicKey));
console.log("buyer", buyer.publicKey.toBase58(), await fund(buyer, 1));
let mint = st.mint;
if (!mint) { mint = (await createMint(conn, payer, payer.publicKey, null, 6)).toBase58(); st.mint = mint; fs.writeFileSync(out, JSON.stringify(st)); }
const { PublicKey } = await import("@solana/web3.js");
const m = new PublicKey(mint);
const bAta = await getOrCreateAssociatedTokenAccount(conn, payer, m, buyer.publicKey);
const mAta = await getOrCreateAssociatedTokenAccount(conn, payer, m, merchant.publicKey);
await mintTo(conn, payer, m, bAta.address, payer, 10_000 * 1e6);
console.log(JSON.stringify({ mint, merchant: merchant.publicKey.toBase58(), merchantAta: mAta.address.toBase58(), buyer: buyer.publicKey.toBase58() }));
