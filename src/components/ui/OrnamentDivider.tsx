import { palette } from "@/lib/palette"

interface Props {
  lineColor?:  string
  gemColor?:   string
  lineWidth?:  string
  className?:  string
}

export function OrnamentDivider({
  lineColor = palette.vinoDark,
  gemColor  = palette.gold,
  lineWidth = "4rem",
  className = "",
}: Props) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <span className="block h-0.5" style={{ width: lineWidth, backgroundColor: lineColor }} />
      <span className="block w-2 h-2 rotate-45 shrink-0" style={{ backgroundColor: gemColor }} />
      <span className="block h-0.5" style={{ width: lineWidth, backgroundColor: lineColor }} />
    </div>
  )
}
