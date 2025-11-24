export const encryptTokens = async (text: string, passphrase: string) => {
  const enc = new TextEncoder();

  // 1. Random salt
  const salt = crypto.getRandomValues(new Uint8Array(16));

  // 2. Derive key
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt']
  );

  // 3. IV
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // 4. Encrypt
  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    enc.encode(text)
  );

  return {
    ciphertext: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
    iv: btoa(String.fromCharCode(...iv)),
    salt: btoa(String.fromCharCode(...salt)),
  };
};

export const decryptTokens = async (data: any, passphrase: string) => {
  const enc = new TextEncoder();

  const salt = Uint8Array.from(atob(data.salt), (c) => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(data.iv), (c) => c.charCodeAt(0));
  const ciphertext = Uint8Array.from(atob(data.ciphertext), (c) => c.charCodeAt(0));

  // Derive key again
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const decrypted = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv,
    },
    key,
    ciphertext
  );

  return new TextDecoder().decode(decrypted);
};
