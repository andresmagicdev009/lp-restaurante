import { cloneElement, isValidElement } from "react"
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react"

/* ── Types ── */
type Variant = "primary" | "outline" | "ghost"
type Shape = "rounded" | "square" | "circle" | "pill"
type Size = "xs" | "sm" | "md" | "lg" | "xl"

interface BaseProps {
  children?:   ReactNode
  variant?:    Variant
  shape?:      Shape
  size?:       Size | number
  leftIcon?:   ReactNode
  rightIcon?:  ReactNode
  iconSize?:   Size | number
  glow?:       boolean
  className?:  string
}

/* When used as <a> */
interface AsAnchorProps extends BaseProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseProps> {
  href: string
}

/* When used as <button> */
interface AsButtonProps extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseProps> {
  href?: never
}

type ButtonProps = AsAnchorProps | AsButtonProps

/* ── Variant class map ── */
const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "btn-primary",
  outline: "btn-outline",
  ghost:   "btn-ghost",
}

/* ── Size class map ── */
const SIZE_CLASSES: Record<Size, string> = {
  xs: "text-xs px-2 py-1",
  sm: "text-sm px-3 py-1.5",
  md: "text-sm px-4 py-2",
  lg: "text-base px-6 py-3",
  xl: "text-lg px-8 py-4",
}

/* ── Shape class map ── */
const SHAPE_CLASSES: Record<Shape, string> = {
  rounded: "rounded-lg",
  square:  "rounded-none",
  circle:  "rounded-full !p-0 flex items-center justify-center shrink-0",
  pill:    "rounded-full",
}

/* ── Circle fixed dimensions ── */
const CIRCLE_SIZE_CLASSES: Record<Size, string> = {
  xs: "w-7 h-7",
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-12 h-12",
  xl: "w-14 h-14",
}

const ICON_SIZE_PX: Record<Size, number> = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 35,
}

const resolveCircleSize = (size: Size | number): { cls: string; style?: React.CSSProperties } =>
  typeof size === "number"
    ? { cls: "", style: { width: size, height: size } }
    : { cls: CIRCLE_SIZE_CLASSES[size] }

const resolveButtonSize = (size: Size | number): string =>
  typeof size === "number" ? SIZE_CLASSES["md"] : SIZE_CLASSES[size]

const resolveIconSize = (iconSize: Size | number): number =>
  typeof iconSize === "number" ? iconSize : ICON_SIZE_PX[iconSize]

const withSize = (icon: ReactNode, size: number) =>
  isValidElement(icon) ? cloneElement(icon as React.ReactElement<{ size?: number }>, { size }) : icon

/* ── Component ── */
const Button = ({ children, variant = "primary", shape = "rounded", size = "md", leftIcon, rightIcon, iconSize, glow, className = "", ...rest }: ButtonProps) => {
  const circleSize = shape === "circle" ? resolveCircleSize(size) : null
  const sizeClass  = circleSize ? circleSize.cls : resolveButtonSize(size)
  const sizeStyle  = circleSize?.style ?? {}
  const classes = [VARIANT_CLASSES[variant], SHAPE_CLASSES[shape], sizeClass, "inline-flex items-center gap-2", glow ? "btn-glow" : "", className].filter(Boolean).join(" ")

  const left  = iconSize != null && leftIcon  ? withSize(leftIcon,  resolveIconSize(iconSize)) : leftIcon
  const right = iconSize != null && rightIcon ? withSize(rightIcon, resolveIconSize(iconSize)) : rightIcon

  const content = (
    <>
      {left}
      {children}
      {right}
    </>
  )

  if ("href" in rest && rest.href) {
    const { href, ...anchorRest } = rest as AsAnchorProps
    return (
      <a href={href} className={classes} style={sizeStyle} {...anchorRest}>
        {content}
      </a>
    )
  }

  const { style: externalStyle, ...buttonRest } = rest as AsButtonProps
  return (
    <button className={classes} style={{ ...sizeStyle, ...externalStyle }} {...buttonRest}>
      {content}
    </button>
  )
}

export default Button
