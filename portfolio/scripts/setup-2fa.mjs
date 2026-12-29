import { randomBytes } from 'node:crypto'

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'
const totp = Array.from(randomBytes(32), (b) => alphabet[b % 32]).join('')

console.log('\nA ajouter dans Vercel (ne les partage avec personne) :\n')
console.log('TOTP_SECRET=' + totp)
console.log('SESSION_SECRET=' + randomBytes(32).toString('hex'))
console.log('\nADMIN_PASSWORD : choisis une longue phrase de passe (16 caracteres ou plus).')
console.log('\nDans ton application d\'authentification, saisis la cle TOTP_SECRET (type : basee sur le temps).\n')
