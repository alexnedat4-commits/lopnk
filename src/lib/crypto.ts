import CryptoJS from 'crypto-js'

export function encryptData(data: string, password: string): { encrypted: string; salt: string; iv: string } {
  const salt = CryptoJS.lib.WordArray.random(128 / 8)
  const iv = CryptoJS.lib.WordArray.random(128 / 8)
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: 256 / 32,
    iterations: 10000,
    hasher: CryptoJS.algo.SHA256,
  })
  const encrypted = CryptoJS.AES.encrypt(data, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  return {
    encrypted: encrypted.toString(),
    salt: salt.toString(),
    iv: iv.toString(),
  }
}

export function decryptData(encrypted: string, salt: string, iv: string, password: string): string {
  const saltParsed = CryptoJS.enc.Hex.parse(salt)
  const ivParsed = CryptoJS.enc.Hex.parse(iv)
  const key = CryptoJS.PBKDF2(password, saltParsed, {
    keySize: 256 / 32,
    iterations: 10000,
    hasher: CryptoJS.algo.SHA256,
  })
  const decrypted = CryptoJS.AES.decrypt(encrypted, key, {
    iv: ivParsed,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  })
  const result = decrypted.toString(CryptoJS.enc.Utf8)
  if (!result) throw new Error('Decryption failed: invalid password')
  return result
}

export function hashPassword(password: string, salt: string): string {
  const saltParsed = CryptoJS.enc.Hex.parse(salt)
  return CryptoJS.PBKDF2(password, saltParsed, {
    keySize: 256 / 32,
    iterations: 10000,
    hasher: CryptoJS.algo.SHA256,
  }).toString()
}

export function generateSalt(): string {
  return CryptoJS.lib.WordArray.random(128 / 8).toString()
}

export function shortAddress(address: string, start = 6, end = 4): string {
  if (!address) return ''
  if (address.length <= start + end) return address
  return `${address.slice(0, start)}...${address.slice(-end)}`
}

export function isValidEthAddress(address: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(address)
}

export function isValidSolanaAddress(address: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
}
