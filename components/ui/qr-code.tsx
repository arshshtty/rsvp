'use client'

import { QRCodeCanvas } from 'qrcode.react'

export function QRCode({ value }: { value: string }) {
  return (
    <QRCodeCanvas
      value={value}
      size={200}
      level="H"
      includeMargin={true}
    />
  )
}
