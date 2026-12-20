import { toPng } from 'html-to-image'

export async function downloadPagePng(node: HTMLElement, filename: string) {
  const dataUrl = await toPng(node, {
    width: 1080,
    height: 1350,
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: undefined,
    skipFonts: false,
  })
  const link = document.createElement('a')
  link.download = filename
  link.href = dataUrl
  link.click()
  return dataUrl
}

export async function pageToDataUrl(node: HTMLElement) {
  return toPng(node, {
    width: 1080,
    height: 1350,
    pixelRatio: 1,
    cacheBust: true,
    skipFonts: false,
  })
}
