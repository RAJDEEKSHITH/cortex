import { Monitor, Moon, Sun } from "lucide-react"
import { SegmentedControl, type SegmentOption } from "@/components/common/segmented-control"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTheme, type Theme } from "@/lib/use-theme"
import { SettingRow } from "./setting-row"

const THEME_OPTIONS: SegmentOption<Theme>[] = [
  {
    value: "light",
    label: (
      <>
        <Sun /> Light
      </>
    ),
  },
  {
    value: "dark",
    label: (
      <>
        <Moon /> Dark
      </>
    ),
  },
  {
    value: "system",
    label: (
      <>
        <Monitor /> System
      </>
    ),
  },
]

export function AppearanceCard() {
  const { theme, setTheme } = useTheme()

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
      </CardHeader>
      <CardContent>
        <SettingRow
          title="Theme"
          description="System follows your operating system's light / dark setting."
          action={
            <SegmentedControl
              aria-label="Theme"
              options={THEME_OPTIONS}
              value={theme}
              onChange={(next) => next && setTheme(next)}
            />
          }
        />
      </CardContent>
    </Card>
  )
}
