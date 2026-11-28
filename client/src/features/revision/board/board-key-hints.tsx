import { KeyHints, type KeyHint } from "@/features/shortcuts/key-hints"

const HINTS: KeyHint[] = [
  { ids: ["board.down", "board.up", "board.left", "board.right"], label: "select" },
  { ids: ["board.move-left", "board.move-right"], label: "move" },
  { ids: ["board.remove"], label: "remove" },
]

export function BoardKeyHints() {
  return <KeyHints hints={HINTS} />
}
