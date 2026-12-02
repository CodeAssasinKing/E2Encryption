const enc = new TextEncoder();
const dec = new TextDecoder();

export async function makeKey(password, roomName) {
    const baseKey = await crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    )

    return crypto.subtle.deriveKey(
        {name : "PBKDF2", salt: enc.encode(roomName), iterations: 200000, hash: "SHA-256"},
        baseKey,
        {name : "AES-GCM", length: 256},
        false,
        ["encrypt", "decrypt"]
    )
}



function toBase64(bytes) {
    return btoa(String.fromCharCode(...bytes));
}

function fromBase64(string) {
    return Uint8Array.from(atob(string), c => c.charCodeAt(0));
}


export async function encryptText(key, text) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const chiper = await crypto.subtle.encrypt({name: "AES-GCM", iv}, key, enc.encode(text));
    return {iv: toBase64(iv), data: toBase64(new Uint8Array(chiper)) };
}



export async function decryptText(key, payload) {
    const plaintext = await crypto.subtle.decrypt(
        {name:"AES-GCM", iv: fromBase64(payload.iv)},
        key,
        fromBase64(payload.data)
    );

    return dec.decode(plaintext);
}


export async function makeKeyPair() {
    return crypto.subtle.generateKey(
        {name: "ECDH", namedCurve: "P-256"},
        false,
        ["deriveKey"]
    )
}


export async function exportPublicKey(publicKey) {
  const raw = await crypto.subtle.exportKey("raw", publicKey);
  return toBase64(new Uint8Array(raw));
}

export async function deriveSharedKey(privateKey, peerPublicBase64) {
  const peerPublic = await crypto.subtle.importKey(
    "raw",
    fromBase64(peerPublicBase64),
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );

  return crypto.subtle.deriveKey(
    { name: "ECDH", public: peerPublic },
    privateKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}