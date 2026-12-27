// AnomaPay SDK adapter. The SDK (@anomaorg/anoma-app-sdk@2.0.1) is lazy-loaded
// on first use so the page renders instantly and the WASM bindings only load
// when the user actually generates or validates a Pay Address.
//
// What works today with no credentials: keyring generation, Pay Address
// derivation, validation and decoding (all local cryptography).
// What needs Heliax backend/indexer/Envio credentials: the shielded
// mint -> transfer -> burn flow. sendShielded() says so honestly instead of
// faking a transaction hash.

let sdkPromise = null;

export function loadSdk() {
  if (!sdkPromise) {
    sdkPromise = (async () => {
      const sdk = await import("@anomaorg/anoma-app-sdk");
      if (typeof sdk.initSdk === "function") await sdk.initSdk();
      return sdk;
    })();
  }
  return sdkPromise;
}

/** Generate a fresh worker keyring and its Pay Address, entirely in-browser. */
export async function generateWorkerIdentity() {
  const sdk = await loadSdk();
  const keyring = sdk.createUserKeyring();
  const payAddress = sdk.getPayAddressFromKeyring(keyring);
  return { payAddress, valid: sdk.isValidPayAddress(payAddress) };
}

export async function validatePayAddress(payAddress) {
  const sdk = await loadSdk();
  return sdk.isValidPayAddress(String(payAddress ?? "").trim());
}

/** Decode a Pay Address into its four public keys (hex prefixes for display). */
export async function decodePayAddress(payAddress) {
  const sdk = await loadSdk();
  const keys = sdk.decodePayAddress(String(payAddress).trim());
  const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return Object.fromEntries(
    Object.entries(keys).map(([name, bytes]) => [name, { byteLength: bytes.length, hex: hex(bytes) }]),
  );
}

/**
 * Plug-in point for the real shielded send.
 * Deliberately returns an honest blocked status: executing mint -> transfer
 * -> burn requires Heliax-issued backend/indexer/Envio credentials, which
 * this hackathon build does not have. No fake hash, no fake balance.
 */
export async function sendShielded(plan, period) {
  return {
    status: "blocked",
    reason: "butuh kredensial Heliax",
    message:
      "Shielded send is not executed: it needs Heliax backend/indexer/Envio credentials. " +
      "The batch above is fully planned and validated; wiring steps are in README.md.",
    wiring: [
      "1. Obtain backend + indexer (Envio) credentials from Heliax and configure the SDK network config (SupportedChainConfig).",
      "2. Mint: employer deposits USDT and mints shielded resources for the batch total (CreateMintProps).",
      "3. Transfer: build one shielded transfer per worker to their Pay Address (TransferBuilder / receiver).",
      "4. Burn/unshield: each worker burns their note to a public address when cashing out.",
      "5. Publish only the aggregate total + receipt commitments; workers open receipts selectively.",
    ],
    batchSummary: { period, workerCount: plan.workerCount, totalUsdt: plan.totalUsdt },
  };
}
