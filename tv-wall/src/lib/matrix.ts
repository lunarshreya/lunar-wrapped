export function buildLetterMatrix(
  words: string[],
  numbers: string[],
  cols = 13,
  rows = 11,
): { grid: string[][]; highlight: string[][] } {
  const filler = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  const grid = Array.from({ length: rows }, () => Array.from({ length: cols }, () => ''))
  const highlight = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => ''),
  )
  const wordList = words
    .map((word) => word.toUpperCase().replaceAll(' ', '').slice(0, cols))
    .filter(Boolean)
  const numberList = numbers
    .map((num) => num.toUpperCase().replaceAll(' ', '').slice(0, cols))
    .filter(Boolean)

  let rowCursor = 0
  wordList.slice(0, 7).forEach((word, idx) => {
    const row = rowCursor
    if (row >= rows) return
    const start = (idx * 2) % Math.max(1, cols - word.length + 1)
    for (let j = 0; j < word.length; j += 1) {
      if (start + j < cols) {
        grid[row][start + j] = word[j]
        highlight[row][start + j] = 'hl-word'
      }
    }
    rowCursor += idx % 2 === 0 ? 1 : 2
  })

  const numRows = [1, 3, 5, 7, 9, 10]
  numberList.slice(0, 6).forEach((num, idx) => {
    const row = numRows[idx % numRows.length]
    let start = cols - num.length - (idx % 2)
    if (start < 0) start = 0
    const canPlace = [...num].every(
      (_, j) => start + j < cols && highlight[row][start + j] === '',
    )
    if (!canPlace) {
      let placed = false
      for (let rr = 0; rr < rows && !placed; rr += 1) {
        for (let cc = 0; cc <= cols - num.length; cc += 1) {
          if ([...num].every((_, j) => highlight[rr][cc + j] === '')) {
            for (let j = 0; j < num.length; j += 1) {
              grid[rr][cc + j] = num[j]
              highlight[rr][cc + j] = 'hl-num'
            }
            placed = true
            break
          }
        }
      }
    } else {
      for (let j = 0; j < num.length; j += 1) {
        if (start + j < cols) {
          grid[row][start + j] = num[j]
          highlight[row][start + j] = 'hl-num'
        }
      }
    }
  })

  let seed = 7
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (!grid[r][c]) {
        seed = (seed * 31 + r * 17 + c * 13 + 5) % filler.length
        grid[r][c] = filler[seed]
      }
    }
  }

  return { grid, highlight }
}
