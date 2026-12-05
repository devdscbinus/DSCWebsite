import type { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, HTMLAttributes } from "react";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: electric-blue fill. secondary: outlined. ghost: text link with an arrow. Default "primary". */
  variant?: "primary" | "secondary" | "ghost";
  children?: ReactNode;
}
export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  /** Adds the slowly pulsing 6px electric-blue block and the accent border. */
  running?: boolean;
  children?: ReactNode;
}
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Uppercase label above the field. */
  label?: string;
  /** Short glyph inside the field before the text, e.g. ">" or "/". */
  prefix?: string;
}
export interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Small uppercase mono label above the title. */
  eyebrow?: string;
  title?: string;
  /** Keeps the electric-blue top rule drawn; otherwise it draws on hover. */
  active?: boolean;
  children?: ReactNode;
}
export interface TableColumn { key: string; label: string; align?: "left" | "right"; }
export interface TableProps { columns: TableColumn[]; rows: Array<Record<string, ReactNode>>; /** Index of the row shown in the pressed tone. */ activeIndex?: number; className?: string; }
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> { label?: string; }
export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> { label?: string; }
export interface RevealProps extends HTMLAttributes<HTMLDivElement> {
  /** Milliseconds to wait before the fade-up starts; use 80 per item to stagger. */
  delay?: number;
  children?: ReactNode;
}
export interface CodeBlockProps extends HTMLAttributes<HTMLPreElement> {
  /** Plain text, or spans with class dsc-code__k (keyword) or dsc-code__p (parameter, comment). */
  children?: ReactNode;
}

export interface StatsItem { value: string; label: string; }
export interface StatsProps { /** Three or four figures, e.g. { value: "118+", label: "Members per year" }. */ items: StatsItem[]; className?: string; }
