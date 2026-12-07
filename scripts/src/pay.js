// FOOT AI Pay — USDC checkout on Solana (devnet demo)
// Solana Pay transfer request + on-chain reference lookup + memo receipt.
import { Buffer } from "buffer";
globalThis.Buffer = Buffer;
import {
  Connection, Keypair, PublicKey, Transaction, TransactionInstruction,
} from "@solana/web3.js";
import {
  getAssociatedTokenAddressSync, createTransferCheckedInstruction,
} from "@solana/spl-token";
import QRCode from "qrcode";
import { MEMO_PROGRAM_ID } from "@solana/spl-memo";
import CFG from "./config.js";

const MEMO = MEMO_PROGRAM_ID;
const conn = new Connection(CFG.rpc, "confirmed");
const MINT = new PublicKey(CFG.mint);
const MERCHANT = new PublicKey(CFG.merchant);
const MERCHANT_ATA = getAssociatedTokenAddressSync(MINT, MERCHANT);
const buyer = Keypair.fromSecretKey(Uint8Array.from(CFG.demoBuyer));
const $ = (s) => document.querySelector(s);
const fmt = (n) => "$" + n.toFixed(2);
const short = (s) => s.slice(0, 4) + "…" + s.slice(-4);
const explorer = (sig) => `https://explorer.solana.com/tx/${sig}?cluster=devnet`;

const PRODUCTS = {
  ready: { name: "FOOT AI Ready footbed", price: 100, note: "Arch-matched, ships from stock" },
  custom: { name: "FOOT AI Custom footbed", price: 250, note: "Printed from your phone foot scan" },
};
let state = { product: "custom", qty: 1, order: null, t0: 0, timer: null };

function total() { return PRODUCTS[state.product].price * state.qty; }

function renderCart() {
  const p = PRODUCTS[state.product];
  $("#item-name").textContent = p.name;
  $("#item-note").textContent = p.note;
  $("#qty").textContent = state.qty;
  const t = total();
  $("#subtotal").textContent = fmt(t);
  $("#card-fee").textContent = fmt(t * 0.029 + 0.3) + " + 1–3% FX";
  $("#sol-fee").textContent = "≈ $0.001";
  $("#card-settle").textContent = "2–7 days";
  $("#sol-settle").textContent = "≈ 2 seconds";
  $("#pay-amount").textContent = t.toFixed(2) + " USDC";
  document.querySelectorAll("[data-product]").forEach((b) => b.classList.toggle("on", b.dataset.product === state.product));
}

function solanaPayURL(order) {
  const q = new URLSearchParams({
    amount: String(order.amount),
    "spl-token": MINT.toBase58(),
    reference: order.reference.toBase58(),
    label: "FOOT AI",
    message: `${order.name} x${order.qty}`,
    memo: `FOOTAI-${order.id}`,
  });
  return `solana:${MERCHANT.toBase58()}?${q}`;
}

async function startCheckout() {
  const p = PRODUCTS[state.product];
  const order = {
    id: Date.now().toString(36).toUpperCase(),
    name: p.name, qty: state.qty, amount: total(),
    reference: Keypair.generate().publicKey,
  };
  state.order = order;
  $("#order-id").textContent = "FOOTAI-" + order.id;
  const url = solanaPayURL(order);
  $("#sp-url").textContent = url;
  await QRCode.toCanvas($("#qr"), url, { width: 220, margin: 1, color: { dark: "#13233A", light: "#FFFFFF" } });
  show("pay");
  setStatus("Waiting for payment… scan with a Solana wallet, or use the demo wallet.");
  state.t0 = 0;
  watch(order);
}

async function payWithDemoWallet() {
  const o = state.order;
  const btn = $("#demo-pay");
  btn.disabled = true; btn.textContent = "Signing…";
  try {
    const from = getAssociatedTokenAddressSync(MINT, buyer.publicKey);
    const ix = createTransferCheckedInstruction(from, MINT, MERCHANT_ATA, buyer.publicKey, Math.round(o.amount * 1e6), 6);
    ix.keys.push({ pubkey: o.reference, isSigner: false, isWritable: false }); // Solana Pay reference
    const memo = new TransactionInstruction({ programId: MEMO, keys: [], data: Buffer.from(`FOOTAI-${o.id} ${o.name} x${o.qty}`) });
    const tx = new Transaction().add(ix, memo);
    tx.feePayer = buyer.publicKey;
    tx.recentBlockhash = (await conn.getLatestBlockhash()).blockhash;
    tx.sign(buyer);
    state.t0 = performance.now();
    btn.textContent = "Sending…";
    await conn.sendRawTransaction(tx.serialize());
    setStatus("Transaction sent. Confirming on Solana…");
  } catch (e) {
    btn.disabled = false; btn.textContent = "Pay with demo wallet";
    setStatus("Payment failed: " + (e.message || e));
  }
}

function watch(order) {
  clearInterval(state.timer);
  state.timer = setInterval(async () => {
    try {
      const sigs = await conn.getSignaturesForAddress(order.reference, { limit: 1 }, "confirmed");
      if (!sigs.length || sigs[0].err) return;
      clearInterval(state.timer);
      const sig = sigs[0].signature;
      const tx = await conn.getParsedTransaction(sig, { commitment: "confirmed", maxSupportedTransactionVersion: 0 });
      const post = tx.meta.postTokenBalances.find((b) => b.owner === MERCHANT.toBase58() && b.mint === MINT.toBase58());
      const pre = tx.meta.preTokenBalances.find((b) => b.owner === MERCHANT.toBase58() && b.mint === MINT.toBase58());
      const received = (post ? post.uiTokenAmount.uiAmount : 0) - (pre ? pre.uiTokenAmount.uiAmount : 0);
      const ok = Math.abs(received - order.amount) < 1e-6;
      const secs = state.t0 ? ((performance.now() - state.t0) / 1000).toFixed(1) : null;
      receipt(order, sig, received, ok, secs, tx.meta.fee);
    } catch (e) { /* keep polling */ }
  }, 1200);
}

function receipt(order, sig, received, ok, secs, feeLamports) {
  $("#r-status").textContent = ok ? "Paid ✓ — verified on-chain" : "Amount mismatch — flagged";
  $("#r-status").className = ok ? "ok" : "bad";
  $("#r-order").textContent = "FOOTAI-" + order.id;
  $("#r-item").textContent = `${order.name} × ${order.qty}`;
  $("#r-amount").textContent = received.toFixed(2) + " USDC";
  $("#r-fee").textContent = (feeLamports / 1e9).toFixed(6) + " SOL network fee";
  $("#r-time").textContent = secs ? secs + " s from signing to confirmed" : "confirmed";
  $("#r-sig").textContent = short(sig);
  $("#r-sig").href = explorer(sig);
  show("done");
  loadLedger();
}

async function loadLedger() {
  const list = $("#ledger");
  if (!list) return;
  try {
    const sigs = await conn.getSignaturesForAddress(MERCHANT_ATA, { limit: 8 }, "confirmed");
    const txs = await conn.getParsedTransactions(sigs.map((s) => s.signature), { maxSupportedTransactionVersion: 0 });
    list.innerHTML = "";
    txs.forEach((tx, i) => {
      if (!tx) return;
      const memoIx = tx.transaction.message.instructions.find((ix) => ix.programId && ix.programId.toBase58() === MEMO.toBase58());
      const memo = memoIx ? memoIx.parsed : "";
      if (!String(memo).startsWith("FOOTAI-")) return;
      const post = tx.meta.postTokenBalances.find((b) => b.owner === MERCHANT.toBase58());
      const pre = tx.meta.preTokenBalances.find((b) => b.owner === MERCHANT.toBase58());
      const amt = (post ? post.uiTokenAmount.uiAmount : 0) - (pre ? pre.uiTokenAmount.uiAmount : 0);
      const when = new Date((sigs[i].blockTime || 0) * 1000).toLocaleString();
      const li = document.createElement("li");
      li.innerHTML = `<span>${memo}</span><b>+${amt.toFixed(2)} USDC</b><a href="${explorer(sigs[i].signature)}" target="_blank" rel="noopener">${when}</a>`;
      list.appendChild(li);
    });
    if (!list.children.length) list.innerHTML = "<li class='empty'>No payments yet</li>";
  } catch (e) { list.innerHTML = "<li class='empty'>Could not load ledger</li>"; }
}

function setStatus(t) { $("#status").textContent = t; }
function show(step) { document.querySelectorAll("[data-step]").forEach((s) => s.hidden = s.dataset.step !== step); }

document.querySelectorAll("[data-product]").forEach((b) => b.onclick = () => { state.product = b.dataset.product; renderCart(); });
$("#minus").onclick = () => { state.qty = Math.max(1, state.qty - 1); renderCart(); };
$("#plus").onclick = () => { state.qty = Math.min(5, state.qty + 1); renderCart(); };
$("#checkout").onclick = startCheckout;
$("#demo-pay").onclick = payWithDemoWallet;
$("#again").onclick = () => { $("#demo-pay").disabled = false; $("#demo-pay").textContent = "Pay with demo wallet"; show("cart"); };
$("#copy").onclick = () => navigator.clipboard.writeText($("#sp-url").textContent);
$("#merchant-addr").textContent = short(MERCHANT.toBase58());
$("#merchant-addr").href = `https://explorer.solana.com/address/${MERCHANT_ATA.toBase58()}?cluster=devnet`;
renderCart();
show("cart");
loadLedger();
