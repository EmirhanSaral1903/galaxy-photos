/** Çeviri metnindeki **kalın** kısımları <strong> olarak gösterir (metne HTML gömmeden biçim için). */
export default function RichText({ text }: { text: string }) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 === 1 ? <strong key={i}>{part}</strong> : part))
}
