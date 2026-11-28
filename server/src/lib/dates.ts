const pad = (n: number) => String(n).padStart(2, "0")

/** Local-time stamp for file and folder names: "20261128-1405" (or "20261128-140512"). */
export function fileStamp(date: Date, { seconds = false }: { seconds?: boolean } = {}): string {
  const day = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`
  const time = `${pad(date.getHours())}${pad(date.getMinutes())}`
  return `${day}-${time}${seconds ? pad(date.getSeconds()) : ""}`
}
