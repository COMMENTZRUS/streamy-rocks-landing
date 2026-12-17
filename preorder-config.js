/**
 * Streamy.Rocks — Pre-Order Checkout Configuration ($169.00 Founders Batch #1)
 *
 * Fill in your live payment rails below to activate instant Stripe Card & on-chain USDC checkout.
 * Any rail left blank automatically falls back to the 100% refundable $169.00 launch-price reservation flow
 * so buyers never hit a dead link or placeholder wallet address.
 */
window.STREAMY_CHECKOUT_CONFIG = {
  unitPriceUsd: 169.0,
  batchName: "Founders Batch #1",
  maxQuantity: 5,

  // 1. Stripe Payment Link (e.g. "https://buy.stripe.com/your_live_link_id")
  //    Create a $169.00 adjustable-quantity Payment Link in Stripe Dashboard -> Payment Links.
  stripePaymentLink: "",

  // 2. On-Chain USDC Treasury Wallets (canonical 6-decimal USDC only)
  //    Set to your Squads (Solana) and Safe (Base / Ethereum) multisig addresses when ready.
  solanaUsdcWallet: "",
  solanaUsdcMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
  evmUsdcWallet: "",
  baseUsdcContract: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  ethUsdcContract: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",

  // 3. Optional Reservation API Endpoint (accepts JSON POST with reservation details)
  //    Leave empty to confirm locally with a shareable order reference + optional email copy.
  reservationApiUrl: "",
  supportEmail: "orders@streamy.rocks",
};
