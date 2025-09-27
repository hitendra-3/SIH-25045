export function generateQRCode(data: string): string {
  // Simple QR code simulation - in a real app, use a proper QR library
  const qrData = btoa(data) // Base64 encode the data
  return `data:image/svg+xml;base64,${btoa(`
    <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
      <rect width="200" height="200" fill="white"/>
      <rect x="10" y="10" width="20" height="20" fill="black"/>
      <rect x="40" y="10" width="20" height="20" fill="black"/>
      <rect x="70" y="10" width="20" height="20" fill="black"/>
      <rect x="10" y="40" width="20" height="20" fill="black"/>
      <rect x="70" y="40" width="20" height="20" fill="black"/>
      <rect x="10" y="70" width="20" height="20" fill="black"/>
      <rect x="40" y="70" width="20" height="20" fill="black"/>
      <rect x="70" y="70" width="20" height="20" fill="black"/>
      <text x="100" y="100" font-family="monospace" font-size="8" fill="black">${data.substring(0, 20)}...</text>
    </svg>
  `)}`
}

export function downloadQRCode(qrDataUrl: string, filename: string) {
  const link = document.createElement("a")
  link.download = filename
  link.href = qrDataUrl
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export function parseQRCode(qrString: string): { batchId: string; txHash: string } | null {
  try {
    const decoded = atob(qrString)
    return JSON.parse(decoded)
  } catch {
    // Fallback for manual entry
    if (qrString.includes("BATCH")) {
      return {
        batchId: qrString,
        txHash: "0x" + Math.random().toString(16).substring(2, 66),
      }
    }
    return null
  }
}
